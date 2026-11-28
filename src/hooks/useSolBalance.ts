import { useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

/** Live SOL balance for the connected wallet (re-renders on account change). */
export const useSolBalance = () => {
    const { connection } = useConnection();
    const { publicKey } = useWallet();
    const [balance, setBalance] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!publicKey) {
            setBalance(null);
            setLoading(false);
            setError(null);
            return;
        }
        let cancelled = false;
        setLoading(true);
        setError(null);
        connection
            .getBalance(publicKey, 'confirmed')
            .then((lamports) => !cancelled && setBalance(lamports / LAMPORTS_PER_SOL))
            .catch(() => {
                if (!cancelled) {
                    setBalance(null);
                    setError('Unable to load your Devnet balance. Check your connection and try again.');
                }
            })
            .finally(() => !cancelled && setLoading(false));

        const subId = connection.onAccountChange(
            publicKey,
            (info) => {
                setBalance(info.lamports / LAMPORTS_PER_SOL);
                setError(null);
            },
            'confirmed',
        );
        return () => {
            cancelled = true;
            connection.removeAccountChangeListener(subId);
        };
    }, [connection, publicKey]);

    return { balance, loading, error };
};
