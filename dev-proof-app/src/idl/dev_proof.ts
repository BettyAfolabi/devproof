/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/dev_proof.json`.
 */
export type DevProof = {
  "address": "7L6MVAcEDATa38PnTzSmhJKJUiEtPiRbfw7BiaommmPU",
  "metadata": {
    "name": "devProof",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "initialize",
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [],
      "args": []
    },
    {
      "name": "mintCredential",
      "discriminator": [
        136,
        108,
        131,
        240,
        163,
        102,
        204,
        13
      ],
      "accounts": [
        {
          "name": "attestor",
          "writable": true,
          "signer": true
        },
        {
          "name": "attestorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  116,
                  116,
                  101,
                  115,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "attestor"
              }
            ]
          }
        },
        {
          "name": "progressAccount",
          "writable": true
        },
        {
          "name": "mintAuthority",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  110,
                  116,
                  95,
                  97,
                  117,
                  116,
                  104,
                  111,
                  114,
                  105,
                  116,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "prerequisiteProgressAccount",
          "docs": [
            "omitted (None) for tier == 1 — when None, Anchor skips this account's constraints,",
            "so `tier - 1` is never evaluated on the tier == 1 path."
          ],
          "optional": true
        },
        {
          "name": "mint",
          "docs": [
            "One mint per tier credential. Allocated here via bare `init`;",
            "extension init + InitializeMint2 happen manually in the handler."
          ],
          "writable": true
        },
        {
          "name": "recipientTokenAccount",
          "writable": true
        },
        {
          "name": "recipientWalletAccount"
        },
        {
          "name": "tokenProgram"
        },
        {
          "name": "associatedTokenProgram",
          "address": "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "tier",
          "type": "u8"
        },
        {
          "name": "recipientWallet",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "registerAttestor",
      "discriminator": [
        68,
        201,
        86,
        244,
        51,
        113,
        15,
        94
      ],
      "accounts": [
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "attestorAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  116,
                  116,
                  101,
                  115,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "arg",
                "path": "attestorWallet"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "attestorWallet",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "revokeCredential",
      "discriminator": [
        38,
        123,
        95,
        95,
        223,
        158,
        169,
        87
      ],
      "accounts": [
        {
          "name": "attestor",
          "writable": true,
          "signer": true
        },
        {
          "name": "attestorAccount",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  116,
                  116,
                  101,
                  115,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "attestor"
              }
            ]
          }
        },
        {
          "name": "progressAccount",
          "writable": true
        },
        {
          "name": "mintAuthority",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  110,
                  116,
                  95,
                  97,
                  117,
                  116,
                  104,
                  111,
                  114,
                  105,
                  116,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "mint",
          "writable": true
        },
        {
          "name": "recipientTokenAccount",
          "writable": true
        },
        {
          "name": "tokenProgram"
        }
      ],
      "args": [
        {
          "name": "tier",
          "type": "u8"
        },
        {
          "name": "recipientWallet",
          "type": "pubkey"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "attestorAccount",
      "discriminator": [
        52,
        128,
        24,
        134,
        188,
        104,
        3,
        230
      ]
    },
    {
      "name": "progressAccount",
      "discriminator": [
        14,
        246,
        175,
        19,
        160,
        48,
        241,
        159
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "customError",
      "msg": "Custom error message"
    },
    {
      "code": 6001,
      "name": "unauthorized",
      "msg": "Only the admin wallet can register attestors"
    },
    {
      "code": 6002,
      "name": "invalidAdminConfig",
      "msg": "Admin pubkey not configured correctly"
    },
    {
      "code": 6003,
      "name": "attestorInactive",
      "msg": "Attestor account is not active"
    },
    {
      "code": 6004,
      "name": "attestorMismatch",
      "msg": "Signer does not match the attestor account's authority"
    },
    {
      "code": 6005,
      "name": "invalidTier",
      "msg": "Invalid credential tier for this instruction"
    },
    {
      "code": 6006,
      "name": "missingPrerequisite",
      "msg": "Recipient does not hold the required prerequisite tier credential"
    }
  ],
  "types": [
    {
      "name": "attestorAccount",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "isActive",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "progressAccount",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "wallet",
            "type": "pubkey"
          },
          {
            "name": "tier",
            "type": "u8"
          },
          {
            "name": "mint",
            "type": "pubkey"
          },
          {
            "name": "attestor",
            "type": "pubkey"
          },
          {
            "name": "mintedAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "constants": [
    {
      "name": "adminPubkey",
      "type": "string",
      "value": "\"EHAj6mun7mEjSkHHmgo9RqNd31MMgUCcpme82eRWXQgj\""
    },
    {
      "name": "seed",
      "type": "string",
      "value": "\"anchor\""
    }
  ]
};
