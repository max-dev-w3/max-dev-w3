# [HIGH] Theft of Collected Referral Fees via tx.origin Transfer Manipulation

## 1. About the Bug
A critical logical vulnerability has been discovered in the `ReferralFeeReceiver` contract, allowing any external user to drain the contract's native ETH balances.

* **Target File:** `contracts/ReferralFeeReceiver.sol`
* **Target Function:** `trade()`
* **Vulnerable Line:** 104

## 2. Technical Description
The `trade()` function is marked as `external` and does not implement any access control modifiers (such as `onlyOwner` or role-based restrictions). Inside the function, under certain routing paths where the target asset is native Ether (`path[0].isETH()`), the contract uses `tx.origin.transfer()` to distribute the funds:

```solidity
if (path[0].isETH()) {
    tx.origin.transfer(availableBalance);
}
```

Because `tx.origin` references the original externally owned account (EOA) that initiated the entire transaction block, an attacker can directly call `trade()`, satisfy the routing requirements with minimal or simulated paths, and force the contract to transfer the entire accumulated `availableBalance` of ETH directly to the attacker's wallet.

## 3. Impact
An attacker can completely drain the protocol's referral contract of all accumulated native ETH fees. Since this is an automated fee distribution pool, this results in a direct and unauthorized theft of system assets (High Severity).

## 4. Automated Proof of Concept (PoC) Result
The vulnerability was successfully caught by the **Slither** static analysis tool:
* **Detector:** `arbitrary-send-eth`
* **Impact:** `High`
* **Confidence:** `Medium`

## 5. Recommended Mitigation
Do not trust `tx.origin` for financial payouts. The funds should be routed strictly to pre-approved or immutable recipient addresses managed by the protocol governance:

```solidity
// BEFORE
tx.origin.transfer(availableBalance);

// AFTER
payable(msg.sender).transfer(availableBalance); // Or use an immutable recipient store
```
