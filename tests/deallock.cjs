const assert = require('node:assert/strict');
const anchor = require('@coral-xyz/anchor');
const { describe, it } = require('node:test');

const { Keypair, PublicKey, SystemProgram } = anchor.web3;
const provider = anchor.AnchorProvider.env();
anchor.setProvider(provider);

const program = anchor.workspace.Deallock;
const buyer = provider.wallet.publicKey;
const amount = new anchor.BN(10_000_000);
let nextDealId = Date.now();

async function createFundedDeal() {
    const dealId = new anchor.BN(nextDealId++);
    const currentSlot = await provider.connection.getSlot();
    const currentTime = await provider.connection.getBlockTime(currentSlot);
    assert.notEqual(currentTime, null, 'validator must return the current block time');
    const deadline = new anchor.BN(currentTime + 60 * 20);
    const [deal] = PublicKey.findProgramAddressSync(
        [Buffer.from('deal'), buyer.toBuffer(), dealId.toArrayLike(Buffer, 'le', 8)],
        program.programId,
    );
    const [vault] = PublicKey.findProgramAddressSync(
        [Buffer.from('vault'), deal.toBuffer()],
        program.programId,
    );
    const seller = Keypair.generate().publicKey;

    await program.methods
        .createDeal(dealId, 'Localnet test', 'Escrow integration test', amount, deadline)
        .accounts({
            buyer,
            seller,
            deal,
            vault,
            systemProgram: SystemProgram.programId,
        })
        .rpc();
    const vaultBalanceBeforeFunding = await provider.connection.getBalance(vault);
    await program.methods
        .fundDeal()
        .accounts({ buyer, deal, vault, systemProgram: SystemProgram.programId })
        .rpc();
    const vaultBalanceAfterFunding = await provider.connection.getBalance(vault);

    return {
        deal,
        dealId,
        deadline,
        seller,
        vault,
        fundingDelta: vaultBalanceAfterFunding - vaultBalanceBeforeFunding,
    };
}

async function expectFailure(promise) {
    let failed = false;
    try {
        await promise;
    } catch {
        failed = true;
    }
    assert.equal(failed, true, 'expected the transaction to fail');
}

describe('DealLock escrow (Localnet only)', function () {
    it('funds the vault once with the exact agreed amount', { timeout: 1_000_000 }, async function () {
        const { deal, fundingDelta, vault } = await createFundedDeal();
        assert.equal(fundingDelta, amount.toNumber());

        await expectFailure(
            program.methods
                .fundDeal()
                .accounts({ buyer, deal, vault, systemProgram: SystemProgram.programId })
                .rpc(),
        );
    });

    it('releases the exact amount to the named seller and closes the vault', { timeout: 1_000_000 }, async function () {
        const { deal, seller, vault } = await createFundedDeal();
        const stranger = Keypair.generate();
        await expectFailure(
            program.methods
                .releasePayment()
                .accounts({ buyer: stranger.publicKey, seller, deal, vault })
                .signers([stranger])
                .rpc(),
        );

        const sellerBalanceBefore = await provider.connection.getBalance(seller);

        await program.methods
            .releasePayment()
            .accounts({ buyer, seller, deal, vault })
            .rpc();

        const sellerBalanceAfter = await provider.connection.getBalance(seller);
        assert.equal(sellerBalanceAfter - sellerBalanceBefore, amount.toNumber());
        assert.equal(await provider.connection.getAccountInfo(vault), null);
    });

    it('rejects early refunds and refunds the buyer after the deadline', { timeout: 1_000_000 }, async function () {
        const { deal, deadline, vault } = await createFundedDeal();
        await expectFailure(
            program.methods.refundExpired().accounts({ buyer, deal, vault }).rpc(),
        );

        const currentSlot = await provider.connection.getSlot();
        const currentTime = await provider.connection.getBlockTime(currentSlot);
        assert.notEqual(currentTime, null, 'validator must return the current block time');
        const secondsToDeadline = deadline.toNumber() - currentTime + 30;
        const targetSlot = currentSlot + Math.ceil(secondsToDeadline * 3);
        const warp = await provider.connection._rpcRequest('warpSlot', [targetSlot]);
        if (warp.error) {
            throw new Error(`Local validator could not advance its clock: ${warp.error.message}`);
        }

        const balanceBeforeRefund = await provider.connection.getBalance(buyer);
        const vaultBalanceBeforeRefund = await provider.connection.getBalance(vault);
        const signature = await program.methods.refundExpired().accounts({ buyer, deal, vault }).rpc();
        const transaction = await provider.connection.getTransaction(signature, {
            commitment: 'confirmed',
            maxSupportedTransactionVersion: 0,
        });
        assert.notEqual(transaction, null, 'validator must return the confirmed refund transaction');
        const balanceAfterRefund = await provider.connection.getBalance(buyer);
        assert.equal(
            balanceAfterRefund - balanceBeforeRefund,
            vaultBalanceBeforeRefund - transaction.meta.fee,
        );
        assert.equal(await provider.connection.getAccountInfo(vault), null);
    });
});
