// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {FlowSplit} from "../src/FlowSplit.sol";

contract FlowSplitScript is Script {
    function setUp() public {}

    function run() public {
        uint256 deployerPrivateKey =0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a;
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy the FlowSplit contract
        FlowSplit flowSplit = new FlowSplit();
        
        vm.stopBroadcast();
        
        // Log the deployed address
        console.log("FlowSplit deployed at:", address(flowSplit));
    }
}
