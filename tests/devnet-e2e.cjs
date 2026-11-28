/**
 * DealLock — real Devnet end-to-end test (no mocks).
 *
 * Exercises the deployed program at 3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw
 * through the exact same IDL adapter the frontend uses (src/lib/deallock-client.ts):
 *   createDeal -> fundDeal -> confirmDelivery (seller) -> releasePayment (buyer)
 *
 * Deal terms: 0.001 SOL (1_000_000 lamports), 30-minute deadline.
 *
 * Wallets (two separate):
 *   - Default: generates two fresh keypairs and airdrops Devnet SOL.
 *   - Funded:  set BUYER_KEYPAIR / SELLER_KEYPAIR to a JSON secret-key array
 *              (e.g. "[12,34,...]") or a path to such a JSON file. Use wallets
 *              you already funded from https://faucet.solana.com (the public RPC
 *              faucet is closed cluster-wide, so airdrops may be rate-limited).
 *
 * Run:  node tests/devnet-e2e.cjs
 * Every signature printed is a real, confirmed Devnet transaction.
 */
const fs = require('fs');
const anchor = require('@coral-xyz/anchor');
const { Connection, PublicKey, SystemProgram, Keypair } = require('@solana/web3.js');
const { sha256 } = require('@noble/hashes/sha256');
const { Buffer } = require('buffer');

const BN = anchor.BN;
const PROGRAM_ID = new PublicKey('3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw');
const RPC = process.env.DEVNET_RPC || 'https://api.devnet.solana.com';
const conn = new Connection(RPC, { commitment: 'confirmed' });
const supplied = require('../src/idl/deallock.json');

// --- Replicate the frontend adapter EXACTLY (src/lib/deallock-client.ts) ---
const discriminator = (v) => Array.from(sha256(new TextEncoder().encode(v)).subarray(0, 8));
const snakeCase = (n) => n.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`);
const modernType = (t) => {
  if (t === 'publicKey') return 'pubkey';
  if (Array.isArray(t)) return t.map(modernType);
  if (t && typeof t === 'object') {
    return Object.fromEntries(Object.entries(t).map(([k, v]) => {
      if (k === 'defined' && typeof v === 'string') return [k, { name: v }];
      return [k, modernType(v)];
    }));
  }
  return t;
};
const modernDefinition = (d) => ({
  name: d.name,
  type: { ...d.type, ...(d.type.fields ? { fields: d.type.fields.map(({ name, type }) => ({ name, type: modernType(type) })) } : {}) },
});
const idl = {
  address: PROGRAM_ID.toBase58(),
  metadata: { name: supplied.name, version: supplied.version, spec: '0.1.0' },
  instructions: supplied.instructions.map((i) => ({
    name: i.name,
    discriminator: discriminator(`global:${snakeCase(i.name)}`),
    accounts: i.accounts.map(({ name, isMut, isSigner }) => ({ name, writable: isMut, signer: isSigner })),
    args: i.args.map(({ name, type }) => ({ name, type: modernType(type) })),
  })),
  accounts: supplied.accounts.map(({ name }) => ({ name, discriminator: discriminator(`account:${name}`) })),
  events: supplied.events.map(({ name }) => ({ name, discriminator: discriminator(`event:${name}`) })),
  errors: supplied.errors,
  types: [
    ...supplied.accounts.map(modernDefinition),
    ...supplied.types.map(modernDefinition),
    ...supplied.events.map(({ name, fields }) => ({ name, type: { kind: 'struct', fields: fields.map(({ name: fn, type }) => ({ name: fn, type: modernType(type) })) } })),
  ],
};

const kpWallet = (kp) => ({
  publicKey: kp.publicKey,
  signTransaction: async (tx) => { tx.partialSign(kp); return tx; },
  signAllTransactions: async (txs) => { txs.forEach((t) => t.partialSign(kp)); return txs; },
});
const makeProgram = (kp) => new anchor.Program(idl, new anchor.AnchorProvider(conn, kpWallet(kp), { commitment: 'confirmed', preflightCommitment: 'confirmed' }));
const deriveDeal = (buyer, dealId) => PublicKey.findProgramAddressSync([Buffer.from('deal'), buyer.toBuffer(), dealId.toArrayLike(Buffer, 'le', 8)], PROGRAM_ID)[0];
const deriveVault = (deal) => PublicKey.findProgramAddressSync([Buffer.from('vault'), deal.toBuffer()], PROGRAM_ID)[0];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const explorer = (sig) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;

async function confirm(sig) {
  const bh = await conn.getLatestBlockhash('confirmed');
  await conn.confirmTransaction({ signature: sig, ...bh }, 'confirmed');
  return sig;
}
function loadKeypair(envVar) {
  const raw = process.env[envVar];
  if (!raw) return null;
  let arr;
  try { arr = JSON.parse(raw); } catch { arr = JSON.parse(fs.readFileSync(raw, 'utf8')); }
  return Keypair.fromSecretKey(new Uint8Array(arr));
}
async function airdrop(kp, label) {
  for (const amt of [2_000_000_000, 1_000_000_000, 500_000_000]) {
    try {
      const sig = await conn.requestAirdrop(kp.publicKey, amt);
      await confirm(sig);
      const bal = await conn.getBalance(kp.publicKey, 'confirmed');
      console.log(`  airdrop ${label}: requested ${amt / 1e9} SOL -> balance ${(bal / 1e9).toFixed(4)} SOL`);
      if (bal > 0) return bal;
    } catch (e) {
      console.log(`  airdrop ${label} ${amt / 1e9} SOL failed: ${(e.message || '').split('\n')[0]}`);
      await sleep(2500);
    }
  }
  throw new Error(`Could not airdrop SOL to ${label}. Fund it from https://faucet.solana.com and set ${envVarFor(label)}.`);
}
const envVarFor = (label) => (label === 'buyer' ? 'BUYER_KEYPAIR' : 'SELLER_KEYPAIR');

async function statusOf(program, deal) {
  try {
    const d = await program.account.deal.fetch(deal);
    const key = typeof d.status === 'string' ? d.status : Object.keys(d.status)[0];
    return { status: key, buyer: d.buyer.toBase58(), seller: d.seller.toBase58(), amountLamports: d.amountLamports.toString(), deadline: d.deadline.toString() };
  } catch (e) {
    return { error: e.message };
  }
}

(async () => {
  const results = [];
  try {
    console.log('== DealLock Devnet E2E (real transactions) ==');
    console.log('Program:', PROGRAM_ID.toBase58(), '| RPC:', RPC);

    let buyer = loadKeypair('BUYER_KEYPAIR');
    let seller = loadKeypair('SELLER_KEYPAIR');
    if (buyer && seller) {
      console.log('Using funded keypairs from env.');
    } else {
      buyer = buyer || Keypair.generate();
      seller = seller || Keypair.generate();
    }
    console.log('Buyer :', buyer.publicKey.toBase58());
    console.log('Seller:', seller.publicKey.toBase58());

    if (!(await conn.getBalance(buyer.publicKey, 'confirmed'))) await airdrop(buyer, 'buyer');
    if (!(await conn.getBalance(seller.publicKey, 'confirmed'))) await airdrop(seller, 'seller');

    const programBuyer = makeProgram(buyer);
    const programSeller = makeProgram(seller);

    const now = await conn.getBlockTime(await conn.getSlot('confirmed'));
    const deadline = now + 30 * 60; // 30-minute deadline
    const amount = new BN(1_000_000); // 0.001 SOL
    const dealId = new BN(crypto.getRandomValues(new Uint8Array(8)), 'le');
    const deal = deriveDeal(buyer.publicKey, dealId);
    const vault = deriveVault(deal);
    console.log('Deal PDA :', deal.toBase58());
    console.log('Vault PDA:', vault.toBase58());
    console.log(`Terms: 0.001 SOL, deadline +${deadline - now}s`);

    let sig = await programBuyer.methods
      .createDeal(dealId, 'Devnet E2E', 'Real end-to-end verification deal', amount, new BN(deadline))
      .accountsStrict({ buyer: buyer.publicKey, seller: seller.publicKey, deal, vault, systemProgram: SystemProgram.programId })
      .rpc();
    await confirm(sig);
    console.log('\n[1] createDeal     sig:', sig, '\n   ', explorer(sig), '\n    state:', JSON.stringify(await statusOf(programBuyer, deal)));
    results.push({ step: 'createDeal', sig, ok: true });

    const vaultBefore = await conn.getBalance(vault, 'confirmed');
    sig = await programBuyer.methods.fundDeal()
      .accountsStrict({ buyer: buyer.publicKey, deal, vault, systemProgram: SystemProgram.programId }).rpc();
    await confirm(sig);
    const vaultAfter = await conn.getBalance(vault, 'confirmed');
    console.log('\n[2] fundDeal       sig:', sig, '\n   ', explorer(sig), `\n    vault: ${vaultBefore} -> ${vaultAfter} (delta ${vaultAfter - vaultBefore})`, '\n    state:', JSON.stringify(await statusOf(programBuyer, deal)));
    results.push({ step: 'fundDeal', sig, ok: true, vaultDelta: vaultAfter - vaultBefore });

    sig = await programSeller.methods.confirmDelivery()
      .accountsStrict({ buyer: buyer.publicKey, seller: seller.publicKey, deal, vault }).rpc();
    await confirm(sig);
    console.log('\n[3] confirmDelivery sig:', sig, '\n   ', explorer(sig), '\n    state:', JSON.stringify(await statusOf(programBuyer, deal)));
    results.push({ step: 'confirmDelivery', sig, ok: true });

    const sellerBefore = await conn.getBalance(seller.publicKey, 'confirmed');
    sig = await programBuyer.methods.releasePayment()
      .accountsStrict({ buyer: buyer.publicKey, seller: seller.publicKey, deal, vault }).rpc();
    await confirm(sig);
    const sellerAfter = await conn.getBalance(seller.publicKey, 'confirmed');
    const vaultInfo = await conn.getAccountInfo(vault, 'confirmed');
    console.log('\n[4] releasePayment sig:', sig, '\n   ', explorer(sig), `\n    seller: ${sellerBefore} -> ${sellerAfter} (delta ${sellerAfter - sellerBefore})`, `\n    vault: ${vaultInfo === null ? 'CLOSED' : 'still exists'}`, '\n    state:', JSON.stringify(await statusOf(programBuyer, deal)));
    results.push({ step: 'releasePayment', sig, ok: true, sellerDelta: sellerAfter - sellerBefore, vaultClosed: vaultInfo === null });

    console.log('\n== RESULT: ALL 4 STEPS PASSED ==');
    console.log(JSON.stringify(results, null, 2));
    process.exitCode = 0;
  } catch (e) {
    console.error('\n== E2E FAILED ==');
    console.error('message:', e && e.message);
    if (e && e.logs) console.error('logs:\n' + e.logs.join('\n'));
    if (e && e.error) console.error('error:', JSON.stringify(e.error));
    console.error('partial results:', JSON.stringify(results, null, 2));
    process.exitCode = 1;
  }
})();