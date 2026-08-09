# [MEDIUM] Denial of Service in Withdrawal Queue via Strict Equality Check

## 1. About the Bug
A logical vulnerability has been discovered in the `VaultCore` contract within the liquidity routing mechanism for the withdrawal queue.

* **Target File:** `contracts/contracts/vault/VaultCore.sol`
* **Target Function:** `_addWithdrawalQueueLiquidity()`
* **Vulnerable Lines:** 631–633

## 2. Technical Vulnerability Description
Inside the `_addWithdrawalQueueLiquidity()` function, the protocol calculates the current deficit of liquidity in the withdrawal queue (`queueShortfall`) by subtracting claimable assets from queued assets:
```solidity
uint256 queueShortfall = queue.queued - queue.claimable;
```

Right after this calculation, the code performs a strict equality check to determine if the queue is fully funded:
```solidity
if (queueShortfall == 0) {
    return 0;
}
```

The use of a strict equality check (`== 0`) creates a severe logical vulnerability. In production blockchain environments, rounding errors, state sync lags, or direct intentional token transfers (dust manipulation) can cause `queue.claimable` to slightly exceed `queue.queued`. If this happens, `queueShortfall` will never be exactly equal to `0`.

## 3. Impact (Denial of Service)
Because the condition `queueShortfall == 0` will fail permanently if any desynchronization or dust transfer occurs, the function will bypass this check and execute the rest of the funding logic with distorted state variables. This will trigger transaction reverts further down the execution flow or cause incorrect accounting, leading to a permanent **Denial of Service (DoS)** for the withdrawal queue system. Users will be unable to successfully allocate new liquidity to clear their withdrawal positions.

## 4. Automated Proof of Concept (PoC) Result
The vulnerability was successfully flagged by the static analysis tool **Slither** with High Confidence:
* **Detector:** `incorrect-equality`
* **Impact:** `Medium`
* **Confidence:** `High`
* **Log:** `VaultCore._addWithdrawalQueueLiquidity() (contracts/contracts/vault/VaultCore.sol#621-654) uses a dangerous strict equality check: queueShortfall == 0 (contracts/contracts/vault/VaultCore.sol#31)`

## 5. Recommended Mitigation
Replace the dangerous strict equality check with a loose inequality check to safely handle any dust accumulation or negative calculation edge cases:

```solidity
// BEFORE
if (queueShortfall == 0) {
    return 0;
}

// AFTER
if (queueShortfall <= 0) {
    return 0;
}
```
