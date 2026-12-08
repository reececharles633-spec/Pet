import { encodeFunctionData, erc20Abi, isAddress } from 'viem';
export const TEST_CHAIN_ID = 84532;
export const TEST_USDC = '0x036CbD53842c5426634e7929541eC2318f3dCF7e';
export function testTransfer(recipient, chainId) {
 if (Number(chainId) !== TEST_CHAIN_ID) throw new Error('Wallet is not on Base Sepolia.');
 if (!isAddress(recipient || '') || /^0x0{40}$/i.test(recipient)) throw new Error('Invalid test recipient.');
 return {to:TEST_USDC,data:encodeFunctionData({abi:erc20Abi,functionName:'transfer',args:[recipient,1000000n]}),value:0n,chainId:TEST_CHAIN_ID};
}
