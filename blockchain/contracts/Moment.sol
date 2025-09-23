// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract Moment is ERC721, ERC721URIStorage, Ownable, AccessControl {
    uint256 private _nextTokenId = 1; // 토큰 ID 1부터 시작

    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    constructor() 
    ERC721("Moment Test1", "MTM")
    Ownable(msg.sender)
    AccessControl()
    {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }

    // 단일 민트
    function mint(address to, string memory uri) public onlyRole(MINTER_ROLE) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    // 배치 민트: 각 tokenId마다 다른 URI 사용 가능
    function batchMint(address to, string[] memory uris) public onlyRole(MINTER_ROLE) {
        require(uris.length > 0, "No URIs provided");

        for (uint256 i = 0; i < uris.length; i++) {
            uint256 tokenId = _nextTokenId++;
            _safeMint(to, tokenId);
            _setTokenURI(tokenId, uris[i]);
        }
    }

    // ERC721URIStorage override
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    // 인터페이스 지원 체크
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    // 관리자가 다른 계정에 민터 권한 부여 가능
    function addMinter(address account) public onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(MINTER_ROLE, account);
    }

    // 관리자가 다른 계정에 민터 권한 제거 가능
    function removeMinter(address account) public onlyRole(DEFAULT_ADMIN_ROLE) {
        revokeRole(MINTER_ROLE, account);
    }
}
