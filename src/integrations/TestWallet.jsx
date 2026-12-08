import React, { useState } from 'react';
import { PrivyProvider, usePrivy, useWallets, useSendTransaction } from '@privy-io/react-auth';
import { isAddress } from 'viem';
import { testTransfer } from '../../lib/test-payment.mjs';
import { baseSepolia } from 'viem/chains';

const recipient = import.meta.env.VITE_TEST_USDC_RECIPIENT;
function WalletTest() {
 const {ready,authenticated,login,logout}=usePrivy();
 const {wallets}=useWallets(); const {sendTransaction}=useSendTransaction();
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 async function send(){
  setBusy(true);setMessage('');
  try {
   const wallet=wallets[0]; if(!wallet) throw new Error('Connect a wallet first.');
   await wallet.switchChain(baseSepolia.id);
   const provider=await wallet.getEthereumProvider();
   const chain=await provider.request({method:'eth_chainId'});
   const tx=testTransfer(recipient,chain);
   const {hash}=await sendTransaction(tx,{address:wallet.address});
   setMessage(`Transaction submitted: ${hash}. This is not verified settlement or an adoption payment. Check the testnet explorer.`);
  } catch(e){setMessage(e?.message || 'Transfer was not submitted.');} finally {setBusy(false)}
 }
 return <div className="admin-note"><strong>Base Sepolia test wallet</strong><p>Transfers exactly 1 test USDC to the configured test address. This is not connected to an inquiry, reservation, ledger, or refund. You need test ETH for gas and test USDC; no mainnet assets should be used.</p>{!ready?<p>Loading wallet…</p>:!authenticated?<button className="outline-button" onClick={login}>Connect test wallet</button>:<><p>Wallet: {wallets[0]?.address || 'Waiting for wallet'}</p><p>Test recipient: {recipient}</p><button className="btn primary" disabled={busy||!wallets.length} onClick={send}>{busy?'Waiting for wallet…':'Send 1 test USDC'}</button> <button className="outline-button" onClick={logout}>Disconnect</button></>}{message&&<p role="status">{message}</p>}</div>;
}
export default function TestWallet(){
 const appId=import.meta.env.VITE_PRIVY_APP_ID;
 if(!appId || !isAddress(recipient || '') || /^0x0{40}$/i.test(recipient)) return <p>Set the Privy test app ID and a valid non-zero Base Sepolia test recipient in the preview environment.</p>;
 return <PrivyProvider appId={appId} config={{defaultChain:baseSepolia,supportedChains:[baseSepolia],embeddedWallets:{ethereum:{createOnLogin:'users-without-wallets'}}}}><WalletTest/></PrivyProvider>;
}
