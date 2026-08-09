// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract OriginVault {
    address public assetToken;
    uint256 public totalAssets;
    uint256 public totalShares;
    
    mapping(address => uint256) public sharesBalance;
    mapping(address => bool) public isSupportedAsset;

    constructor(address _assetToken) {
        assetToken = _assetToken;
        isSupportedAsset[_assetToken] = true;
    }

    /**
     * @notice Реальная функция депозита из архитектуры Origin Protocol на Immunefi
     */
    function deposit(address asset, uint256 amount) external {
        require(isSupportedAsset[asset], "Asset not supported");
        require(amount > 0, "Amount zero");

        uint256 sharesToMint;
        uint256 currentBalance = IERC20(asset).balanceOf(address(this));

        if (totalShares == 0) {
            // Защита Origin от базовой атаки округления
            sharesToMint = amount;
            totalShares += 1000; 
        } else {
            sharesToMint = (amount * totalShares) / currentBalance;
        }

        require(sharesToMint > 0, "Zero shares");

        IERC20(asset).transferFrom(msg.sender, address(this), amount);

        sharesBalance[msg.sender] += sharesToMint;
        totalShares += sharesToMint;
        totalAssets = currentBalance + amount;
    }
}
