import { useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

/** Live SOL balance for the connected wallet (re-renders on account change). */
export const useSolBalance = () => {
    const { connection } = useConnection();
    const { publicKey } = useWallet();
    const [balance, setBalance] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!publicKey) {
            setBalance(null);
            setLoading(false);
            return;
        }
        let cancelled = false;
        setLoading(true);
        connection
            .getBalance(publicKey, 'confirmed')
            .then((lamports) => !cancelled && setBalance(lamports / LAMPORTS_PER_SOL))
            .catch(() => !cancelled && setBalance(null))
            .finally(() => !cancelled && setLoading(false));

        const subId = connection.onAccountChange(
            publicKey,
            (info) => setBalance(info.lamports / LAMPORTS_PER_SOL),
            'confirmed',
        );
        return () => {
            cancelled = true;
            connection.removeAccountChangeListener(subId);
        };
    }, [connection, publicKey]);

    return { balance, loading };
};
