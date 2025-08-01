// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LabubuToken is ERC20, Ownable {
    constructor(address initialOwner) ERC20("Labubu", "LABUBU") Ownable(initialOwner) {
        _mint(msg.sender, 1000000000 * 10**18);
    }
}
