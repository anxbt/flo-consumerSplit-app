// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract FlowSplit {
    struct Pool {
        address owner;
        uint256 balance;
        bool active;
    }

    Pool[] public pools;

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

    function createPool() external returns (uint256) {
        uint256 poolId = pools.length;
        pools.push(Pool({owner: msg.sender, balance: 0, active: true}));
        emit PoolCreated(poolId, msg.sender);
        return poolId;
    }

    function deposit(uint256 poolId) external payable {
        require(poolId < pools.length, "Pool does not exist");
        require(pools[poolId].active, "Pool is not active");
        require(msg.value > 0, "Amount must be greater than 0");
        pools[poolId].balance += msg.value;
        emit Deposited(poolId, msg.sender, msg.value);
    }

    function withdraw(uint256 poolId) external {
        require(poolId < pools.length, "Pool does not exist");
        require(pools[poolId].active, "Pool is not active");
        require(msg.sender == pools[poolId].owner, "Sender is not the owner");
        require(pools[poolId].balance > 0, "Pool balance is 0");

        uint256 amount = pools[poolId].balance;
        pools[poolId].balance = 0;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");

        emit Withdrawn(poolId, msg.sender, amount);
    }

    function getPool(uint256 poolId) external view returns (Pool memory) {
        require(poolId < pools.length, "Pool does not exist");
        return pools[poolId];
    }

    function getPoolCount() external view returns (uint256) {
        return pools.length;
    }
}
