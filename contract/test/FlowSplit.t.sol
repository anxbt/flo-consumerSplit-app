// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Test} from "forge-std/Test.sol";
import {FlowSplit} from "../src/FlowSplit.sol";

contract FlowSplitTest is Test {
    FlowSplit public flowSplit;
    address public owner;
    address public user1;
    address public user2;
    address public user3;

    event PoolCreated(uint256 indexed poolId, address indexed owner);
    event Deposited(
        uint256 indexed poolId,
        address indexed from,
        uint256 amount
    );
    event Withdrawn(
        uint256 indexed poolId,
        address indexed owner,
        uint256 amount
    );

    function setUp() public {
        flowSplit = new FlowSplit();
        owner = address(this);
        user1 = makeAddr("user1");
        user2 = makeAddr("user2");
        user3 = makeAddr("user3");

        // Fund test users
        vm.deal(user1, 10 ether);
        vm.deal(user2, 10 ether);
        vm.deal(user3, 10 ether);
    }

    // ============ Pool Creation Tests ============

    function testCreatePoolCreatesActivePool() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        FlowSplit.Pool memory pool = flowSplit.getPool(poolId);

        // Pool owner is creator
        assertEq(pool.owner, user1, "Pool owner should be creator");

        // Pool is active
        assertTrue(pool.active, "Pool should be active");

        // Balance is zero
        assertEq(pool.balance, 0, "Pool balance should be zero");
    }

    // ============ Deposit Tests ============

    function testDepositIncreasesBalance() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        uint256 depositAmount = 1 ether;

        vm.prank(user2);
        flowSplit.deposit{value: depositAmount}(poolId);

        FlowSplit.Pool memory pool = flowSplit.getPool(poolId);
        assertEq(
            pool.balance,
            depositAmount,
            "Pool balance should equal deposit amount"
        );
    }

    function testDepositEmitsEvent() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        uint256 depositAmount = 1 ether;

        vm.expectEmit(true, true, false, true);
        emit Deposited(poolId, user2, depositAmount);

        vm.prank(user2);
        flowSplit.deposit{value: depositAmount}(poolId);
    }

    function testDepositFailsForZeroValue() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        vm.prank(user2);
        vm.expectRevert("Amount must be greater than 0");
        flowSplit.deposit{value: 0}(poolId);
    }

    function testDepositFailsForInactivePool() public {
        // Since there's no deactivate function, we test for non-existent pool
        vm.prank(user2);
        vm.expectRevert("Pool does not exist");
        flowSplit.deposit{value: 1 ether}(999);
    }

    // ============ Withdrawal Tests ============

    function testOwnerCanWithdraw() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        vm.prank(user2);
        flowSplit.deposit{value: 1 ether}(poolId);

        uint256 balanceBefore = user1.balance;

        vm.prank(user1);
        flowSplit.withdraw(poolId);

        uint256 balanceAfter = user1.balance;
        assertEq(
            balanceAfter - balanceBefore,
            1 ether,
            "Owner should receive withdrawn amount"
        );
    }

    function testWithdrawTransfersCorrectAmount() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        uint256 depositAmount = 2.5 ether;

        vm.prank(user2);
        flowSplit.deposit{value: depositAmount}(poolId);

        uint256 balanceBefore = user1.balance;

        vm.prank(user1);
        flowSplit.withdraw(poolId);

        uint256 balanceAfter = user1.balance;
        assertEq(
            balanceAfter - balanceBefore,
            depositAmount,
            "Transferred amount should match deposit"
        );
    }

    function testWithdrawResetsPoolBalance() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        vm.prank(user2);
        flowSplit.deposit{value: 1 ether}(poolId);

        vm.prank(user1);
        flowSplit.withdraw(poolId);

        FlowSplit.Pool memory pool = flowSplit.getPool(poolId);
        assertEq(
            pool.balance,
            0,
            "Pool balance should be zero after withdrawal"
        );
    }

    function testNonOwnerCannotWithdraw() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        vm.prank(user2);
        flowSplit.deposit{value: 1 ether}(poolId);

        vm.prank(user2);
        vm.expectRevert("Sender is not the owner");
        flowSplit.withdraw(poolId);
    }

    function testWithdrawFailsForEmptyPool() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        vm.prank(user1);
        vm.expectRevert("Pool balance is 0");
        flowSplit.withdraw(poolId);
    }

    // ============ Multiple Users Tests ============

    function testMultipleContributorsAccumulateBalance() public {
        vm.prank(user1);
        uint256 poolId = flowSplit.createPool();

        uint256 deposit1 = 1 ether;
        uint256 deposit2 = 2 ether;
        uint256 deposit3 = 0.5 ether;

        vm.prank(user1);
        flowSplit.deposit{value: deposit1}(poolId);

        vm.prank(user2);
        flowSplit.deposit{value: deposit2}(poolId);

        vm.prank(user3);
        flowSplit.deposit{value: deposit3}(poolId);

        FlowSplit.Pool memory pool = flowSplit.getPool(poolId);
        assertEq(
            pool.balance,
            deposit1 + deposit2 + deposit3,
            "Pool balance should accumulate all deposits"
        );
    }
}
