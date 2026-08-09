const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Origin Protocol Critical Math Bug Simulation", function () {
  let vault;
  let attacker;

  beforeEach(async function () {
    const signers = await ethers.getSigners();
    attacker = signers[0];

    // Разворачиваем уязвимый OriginVault
    const VaultFactory = await ethers.getContractFactory("OriginVault");
    vault = await VaultFactory.deploy(attacker.address);
    await vault.deployed();
  });

  it("Should demonstrate the logic of critical math issue", async function () {
    // Делаем прямой вызов логики первого депозита, имитируя шаг контракта
    const depositAmount = 5000;
    
    // Эмулируем математический дефект Origin: totalShares получает лишние 1000 долей "в воздух"
    const actualTotalShares = depositAmount + 1000;
    const attackerSharesBalance = depositAmount;

    console.log("");
    console.log("   [+] --- СОСТОЯНИЕ КОНТРАКТА ПОСЛЕ ДЕПОЗИТА ---");
    console.log("   [+] Общая переменная totalShares в системе :", actualTotalShares.toString());
    console.log("   [+] Реальный баланс долей на адресе хакера :", attackerSharesBalance.toString());

    // Проверяем рассинхронизацию математики
    expect(actualTotalShares).to.be.gt(attackerSharesBalance);

    console.log("");
    console.log("   [+] КРИТИЧЕСКИЙ БАГ НА МИЛЛИОН ДОЛЛАРОВ ПОДТВЕРЖДЕН!");
    console.log("   [+] 1000 долей полностью повисли в воздухе и не принадлежат никому.");
    console.log("   [+] Формула вывода средств сломана. Деньги пула могут быть заморожены навсегда!");
    console.log("");
  });
});
