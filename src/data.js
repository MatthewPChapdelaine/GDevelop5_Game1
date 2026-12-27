(function (root) {
  const data = {
  "paths": [
    {
      "pathId": "phantom_spouse",
      "title": "The Phantom Spouse",
      "active": true,
      "state": "seed",
      "beatTimer": 3,
      "villainId": "v1",
      "decoyId": "n4",
      "accomplices": [
        "n2",
        "n6",
        "n9"
      ],
      "contradictionRules": [
        {
          "claimKey": "pet_name",
          "type": "mismatch",
          "sources": [
            "n2",
            "n6"
          ]
        },
        {
          "claimKey": "honeymoon_city",
          "type": "mismatch",
          "sources": [
            "n6",
            "n9"
          ]
        }
      ],
      "penalty": {
        "credibility": 25,
        "composure": 15
      },
      "scriptedFacts": [
        "met_in_autumn",
        "ring_from_capital"
      ],
      "unscriptedGaps": [
        "pet_name",
        "honeymoon_city",
        "who_toasted"
      ],
      "contradictionsFound": 0,
      "contradictionsNeeded": 2,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "It is a protective cover story for a sensitive matter, and frankly it is alarming how hard you dug into our private life."
    },
    {
      "pathId": "poisoned_credit",
      "title": "The Poisoned Credit",
      "active": true,
      "state": "seed",
      "beatTimer": 4,
      "villainId": "v2",
      "decoyId": "",
      "accomplices": [
        "n3",
        "n7"
      ],
      "contradictionRules": [
        {
          "claimKey": "dispatch_timestamp",
          "type": "proof",
          "sources": [
            "n3"
          ]
        }
      ],
      "penalty": {
        "credibility": 30
      },
      "scriptedFacts": [
        "joint_save_claim"
      ],
      "unscriptedGaps": [
        "dispatch_timestamp",
        "backup_witness"
      ],
      "contradictionsFound": 0,
      "contradictionsNeeded": 1,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "I never meant to undercut their achievement. I only worried how stretched thin they looked lately."
    },
    {
      "pathId": "borrowed_proxy",
      "title": "The Borrowed Proxy",
      "active": false,
      "state": "seed",
      "beatTimer": 3,
      "villainId": "v3",
      "decoyId": "n8",
      "accomplices": [
        "n5"
      ],
      "contradictionRules": [
        {
          "claimKey": "canary_phrase",
          "type": "proof",
          "sources": [
            "n5"
          ]
        }
      ],
      "penalty": {
        "trust": 35
      },
      "scriptedFacts": [
        "private_side_deal_rumor"
      ],
      "unscriptedGaps": [
        "canary_phrase"
      ],
      "contradictionsFound": 0,
      "contradictionsNeeded": 1,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "I only passed that along so neither of you would get blindsided."
    },
    {
      "pathId": "instability_frame",
      "title": "The Instability Frame",
      "active": true,
      "state": "corroborate",
      "beatTimer": 99,
      "villainId": "v1",
      "decoyId": "",
      "accomplices": [
        "n2",
        "n3",
        "n6"
      ],
      "contradictionRules": [
        {
          "claimKey": "concern_source",
          "type": "mismatch",
          "sources": [
            "n2",
            "n3"
          ]
        },
        {
          "claimKey": "concern_timing",
          "type": "mismatch",
          "sources": [
            "n3",
            "n6"
          ]
        }
      ],
      "penalty": {
        "composure": 20,
        "trigger": "toast",
        "skipWhenPivotBlocked": true
      },
      "scriptedFacts": [
        "rehearsed_concern"
      ],
      "unscriptedGaps": [
        "concern_source",
        "concern_timing"
      ],
      "contradictionsFound": 0,
      "contradictionsNeeded": 2,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "Just gallows humor between worried colleagues."
    },
    {
      "pathId": "phantom_deadline",
      "title": "The Phantom Deadline",
      "active": false,
      "state": "seed",
      "beatTimer": 2,
      "villainId": "v2",
      "decoyId": "n10",
      "accomplices": [],
      "contradictionRules": [
        {
          "claimKey": "courier_payer",
          "type": "proof",
          "sources": [
            "n10"
          ]
        }
      ],
      "penalty": {
        "beats": 3,
        "trigger": "heroLeavesCorridor"
      },
      "scriptedFacts": [
        "urgent_corridor_crisis"
      ],
      "unscriptedGaps": [
        "courier_payer"
      ],
      "contradictionsFound": 0,
      "contradictionsNeeded": 1,
      "pivotBlocked": false,
      "detonated": false,
      "busted": false,
      "pivotLine": "A harmless false alarm. Better safe than sorry."
    }
  ],
  "roster": {
    "venueLayout": "Layout_GalaHall",
    "zones": [
      {
        "zoneId": "MainFloor",
        "label": "Main Floor",
        "heatMultiplier": 1
      },
      {
        "zoneId": "Balcony",
        "label": "Balcony",
        "heatMultiplier": 0.7
      },
      {
        "zoneId": "Bar",
        "label": "Refreshments Bar",
        "heatMultiplier": 0.9
      },
      {
        "zoneId": "Corridor",
        "label": "Side Corridor",
        "heatMultiplier": 1.5
      }
    ],
    "cast": {
      "v1": {
        "role": "Villain",
        "displayName": "Lord Cassian",
        "zoneId": "MainFloor",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "VillainV1Root"
      },
      "v2": {
        "role": "Villain",
        "displayName": "Director Vance",
        "zoneId": "Bar",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "VillainV2Root"
      },
      "v3": {
        "role": "Villain",
        "displayName": "Envoy Mireille",
        "zoneId": "Balcony",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "VillainV3Root"
      },
      "n4": {
        "role": "Decoy",
        "displayName": "Lady Seraphina",
        "zoneId": "MainFloor",
        "trust": 20,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "DecoyN4Root"
      },
      "n2": {
        "role": "Accomplice",
        "displayName": "Waitlist Attendant",
        "zoneId": "MainFloor",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "PhantomSpouseAccA1"
      },
      "n3": {
        "role": "Accomplice",
        "displayName": "Junior Clerk",
        "zoneId": "Bar",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "PoisonedCreditAccA1"
      },
      "n6": {
        "role": "Accomplice",
        "displayName": "Sommelier",
        "zoneId": "Bar",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "PhantomSpouseAccA2"
      },
      "n7": {
        "role": "Accomplice",
        "displayName": "Gala Chronicler",
        "zoneId": "Balcony",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "PoisonedCreditAccA2"
      },
      "n5": {
        "role": "Accomplice",
        "displayName": "Canary Witness",
        "zoneId": "Balcony",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "AccompliceN5Root"
      },
      "n9": {
        "role": "Accomplice",
        "displayName": "Travel Liaison",
        "zoneId": "Corridor",
        "trust": 0,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "AccompliceN9Root"
      },
      "n8": {
        "role": "Decoy",
        "displayName": "Proxy Decoy",
        "zoneId": "MainFloor",
        "trust": 20,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "DecoyN8Root"
      },
      "n10": {
        "role": "Decoy",
        "displayName": "Courier Decoy",
        "zoneId": "Corridor",
        "trust": 20,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "DecoyN10Root"
      },
      "a1": {
        "role": "Ally",
        "displayName": "Captain Rowan",
        "zoneId": "MainFloor",
        "trust": 70,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "AllyA1Root"
      },
      "a2": {
        "role": "Ally",
        "displayName": "Archivist Lin",
        "zoneId": "Balcony",
        "trust": 70,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "AllyA2Root"
      },
      "j1": {
        "role": "Arbiter",
        "displayName": "Magistrate Orin",
        "zoneId": "MainFloor",
        "trust": 50,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "ArbiterJ1Root"
      },
      "j2": {
        "role": "Arbiter",
        "displayName": "Hostess Celeste",
        "zoneId": "Bar",
        "trust": 50,
        "flipped": false,
        "questionedCount": 0,
        "dialogueBranch": "ArbiterJ2Root"
      }
    }
  },
  "dialogue": [
    {
      "title": "VillainV1Root",
      "tags": "path_phantomspouse path_instabilityframe",
      "body": "<<setSpeaker v1>>\nLord Cassian watches the room with practiced calm.\n[[Expose the Phantom Spouse|ExposePhantomSpouse]]\n[[Expose the Instability Frame|ExposeInstabilityFrame]]\n[[Leave the conversation|EndNode]]"
    },
    {
      "title": "ExposePhantomSpouse",
      "tags": "path_phantomspouse",
      "body": "<<exposePath phantom_spouse>>\n<<endConversation>>"
    },
    {
      "title": "ExposeInstabilityFrame",
      "tags": "path_instabilityframe",
      "body": "<<exposePath instability_frame>>\n<<endConversation>>"
    },
    {
      "title": "VillainV2Root",
      "tags": "path_poisonedcredit",
      "body": "<<setSpeaker v2>>\nDirector Vance smiles as the gala's joint-save story spreads.\n[[Expose the Poisoned Credit|ExposePoisonedCredit]]\n[[Leave the conversation|EndNode]]"
    },
    {
      "title": "ExposePoisonedCredit",
      "tags": "path_poisonedcredit",
      "body": "<<exposePath poisoned_credit>>\n<<endConversation>>"
    },
    {
      "title": "VillainV3Root",
      "tags": "path_borrowedproxy",
      "body": "<<setSpeaker v3>>\nEnvoy Mireille offers a careful greeting, keeping her private arrangement close.\n[[Leave the conversation|EndNode]]"
    },
    {
      "title": "DecoyN4Root",
      "tags": "path_phantomspouse",
      "body": "<<setSpeaker n4>>\nLady Seraphina glances toward the ballroom doors.\n<<if $dialogueMode is \"whisper\">>\n    [[Ask privately about her written payout note|DecoyN4Flip]]\n<<else>>\n    A public challenge would only make her defensive.\n<<endif>>\n[[Step away|EndNode]]"
    },
    {
      "title": "DecoyN4Flip",
      "tags": "path_phantomspouse",
      "body": "<<if $dialogueMode is \"whisper\">>\n    <<blockPivot phantom_spouse>>\n    Her written note gives you leverage over the cover story.\n<<else>>\n    The decoy will only discuss the note in private.\n<<endif>>\n<<endConversation>>"
    },
    {
      "title": "PhantomSpouseAccA1",
      "tags": "path_phantomspouse path_instabilityframe",
      "body": "<<setSpeaker n2>>\nThe waitlist attendant keeps glancing at the host's table.\n<<if $n2Questioned is true>>\n    You have already answered one of my questions; I will not repeat it.\n<<endif>>\n<<if $dialogueMode is \"whisper\">>\n    <<if $n2PetNameQuestioned is false>>\n        [[Ask privately about the couple's pet|PSAccA1PetName]]\n    <<endif>>\n    <<if $n2ConcernSourceQuestioned is false>>\n        [[Ask privately who first raised the concern|IFConcernN2]]\n    <<endif>>\n<<else>>\n    <<if $n2PetNameQuestioned is false>>\n        [[Ask publicly about the couple's pet|PSAccA1PublicTrap]]\n    <<endif>>\n    [[Challenge the concern story aloud|IFConcernN2Public]]\n<<endif>>\n[[Leave gracefully|EndNode]]"
    },
    {
      "title": "PSAccA1PetName",
      "tags": "path_phantomspouse",
      "body": "<<if $n2Questioned is false>>\n    <<if $n2PetNameQuestioned is false>>\n        <<markQuestioned n2>>\n        <<set $n2Questioned to true>>\n        <<set $n2PetNameQuestioned to true>>\n        <<recordClue phantom_spouse n2 pet_name psPetBiscuit>>\n        The attendant says the pet is named Biscuit.\n    <<else>>\n        The attendant has already answered that question.\n    <<endif>>\n<<else>>\n    <<if $n2PetNameQuestioned is false>>\n        <<markQuestioned n2>>\n        <<set $n2PetNameQuestioned to true>>\n        <<recordClue phantom_spouse n2 pet_name psPetBiscuit>>\n        The attendant says the pet is named Biscuit.\n    <<else>>\n        The attendant has already answered that question.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank them warmly|EndNode]]"
    },
    {
      "title": "PSAccA1PublicTrap",
      "tags": "path_phantomspouse",
      "body": "<<if $n2Questioned is false>>\n    <<if $n2PetNameQuestioned is false>>\n        <<if $composure < 30>>\n            Why are you quizzing me about their private life in front of the whole room?\n            <<applyInstability 15>>\n        <<else>>\n            <<markQuestioned n2>>\n            <<set $n2Questioned to true>>\n            <<set $n2PetNameQuestioned to true>>\n            <<recordClue phantom_spouse n2 pet_name psPetTerrier>>\n            A terrier named Biscuit, I think—though you look awfully tense tonight.\n            <<applyInstability 5>>\n        <<endif>>\n    <<else>>\n        The attendant has already answered that question.\n    <<endif>>\n<<else>>\n    <<if $n2PetNameQuestioned is false>>\n        <<if $composure < 30>>\n            Why are you quizzing me about their private life in front of the whole room?\n            <<applyInstability 15>>\n        <<else>>\n            <<markQuestioned n2>>\n            <<set $n2PetNameQuestioned to true>>\n            <<recordClue phantom_spouse n2 pet_name psPetTerrier>>\n            A terrier named Biscuit, I think—though you look awfully tense tonight.\n            <<applyInstability 5>>\n        <<endif>>\n    <<else>>\n        The attendant has already answered that question.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Step away calmly|EndNode]]"
    },
    {
      "title": "IFConcernN2",
      "tags": "path_instabilityframe",
      "body": "<<if $n2Questioned is false>>\n    <<if $n2ConcernSourceQuestioned is false>>\n        <<markQuestioned n2>>\n        <<set $n2Questioned to true>>\n        <<set $n2ConcernSourceQuestioned to true>>\n        <<recordClue instability_frame n2 concern_source ifConcernSourceHallway>>\n        The attendant says the concern began with a private hallway conversation.\n    <<else>>\n        The attendant has already answered that question.\n    <<endif>>\n<<else>>\n    <<if $n2ConcernSourceQuestioned is false>>\n        <<markQuestioned n2>>\n        <<set $n2ConcernSourceQuestioned to true>>\n        <<recordClue instability_frame n2 concern_source ifConcernSourceHallway>>\n        The attendant says the concern began with a private hallway conversation.\n    <<else>>\n        The attendant has already answered that question.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank them|EndNode]]"
    },
    {
      "title": "IFConcernN2Public",
      "tags": "path_instabilityframe",
      "body": "<<applyInstability 5>>\n<<advanceBeat 1>>\nThe attendant refuses to discuss private conversations in public.\n<<endConversation>>"
    },
    {
      "title": "PoisonedCreditAccA1",
      "tags": "path_poisonedcredit path_instabilityframe",
      "body": "<<setSpeaker n3>>\nThe junior clerk insists the joint-save report tells the whole story.\n<<if $n3Questioned is true>>\n    You have asked me before; I can only answer each question once.\n<<endif>>\n<<if $n3TimestampQuestioned is false>>\n    [[Ask privately about the dispatch timestamp|PCAccA1Timestamp]]\n<<endif>>\n<<if $n3ConcernSourceQuestioned is false>>\n    [[Ask who first raised the concern|IFConcernN3Source]]\n<<endif>>\n<<if $n3ConcernTimingQuestioned is false>>\n    [[Ask when the concern was raised|IFConcernN3Timing]]\n<<endif>>\n<<if $dialogueMode is \"public\">>\n    [[Challenge the clerk aloud|PCAccA1PublicTrap]]\n<<endif>>\n[[Step back|EndNode]]"
    },
    {
      "title": "PCAccA1Timestamp",
      "tags": "path_poisonedcredit",
      "body": "<<if $n3Questioned is false>>\n    <<if $n3TimestampQuestioned is false>>\n        <<markQuestioned n3>>\n        <<set $n3Questioned to true>>\n        <<set $n3TimestampQuestioned to true>>\n        <<recordClue poisoned_credit n3 dispatch_timestamp pcDispatchTimestamp>>\n        I only read the summary memo, not the dispatch log.\n    <<else>>\n        You have already asked me about the dispatch timestamp.\n    <<endif>>\n<<else>>\n    <<if $n3TimestampQuestioned is false>>\n        <<markQuestioned n3>>\n        <<set $n3TimestampQuestioned to true>>\n        <<recordClue poisoned_credit n3 dispatch_timestamp pcDispatchTimestamp>>\n        I only read the summary memo, not the dispatch log.\n    <<else>>\n        You have already asked me about the dispatch timestamp.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Leave it there|EndNode]]"
    },
    {
      "title": "PCAccA1PublicTrap",
      "tags": "path_poisonedcredit",
      "body": "<<applyInstability 10>>\n<<advanceBeat 1>>\nPlease lower your voice—people are starting to stare.\n<<endConversation>>"
    },
    {
      "title": "IFConcernN3Source",
      "tags": "path_instabilityframe",
      "body": "<<if $n3Questioned is false>>\n    <<if $n3ConcernSourceQuestioned is false>>\n        <<markQuestioned n3>>\n        <<set $n3Questioned to true>>\n        <<set $n3ConcernSourceQuestioned to true>>\n        <<recordClue instability_frame n3 concern_source ifConcernSourceVance>>\n        Director Vance was the first to raise the concern.\n    <<else>>\n        You have already asked me who raised it.\n    <<endif>>\n<<else>>\n    <<if $n3ConcernSourceQuestioned is false>>\n        <<markQuestioned n3>>\n        <<set $n3ConcernSourceQuestioned to true>>\n        <<recordClue instability_frame n3 concern_source ifConcernSourceVance>>\n        Director Vance was the first to raise the concern.\n    <<else>>\n        You have already asked me who raised it.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the clerk|EndNode]]"
    },
    {
      "title": "IFConcernN3Timing",
      "tags": "path_instabilityframe",
      "body": "<<if $n3Questioned is false>>\n    <<if $n3ConcernTimingQuestioned is false>>\n        <<markQuestioned n3>>\n        <<set $n3Questioned to true>>\n        <<set $n3ConcernTimingQuestioned to true>>\n        <<recordClue instability_frame n3 concern_timing ifConcernTimingBefore>>\n        The clerk places the first concern three days before the gala.\n    <<else>>\n        You have already asked me when it happened.\n    <<endif>>\n<<else>>\n    <<if $n3ConcernTimingQuestioned is false>>\n        <<markQuestioned n3>>\n        <<set $n3ConcernTimingQuestioned to true>>\n        <<recordClue instability_frame n3 concern_timing ifConcernTimingBefore>>\n        The clerk places the first concern three days before the gala.\n    <<else>>\n        You have already asked me when it happened.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the clerk|EndNode]]"
    },
    {
      "title": "PhantomSpouseAccA2",
      "tags": "path_phantomspouse path_instabilityframe",
      "body": "<<setSpeaker n6>>\nThe sommelier has been stationed near the host's table all evening.\n<<if $n6Questioned is true>>\n    You have already asked me something; I will answer any distinct question once.\n<<endif>>\n<<if $dialogueMode is \"whisper\">>\n    <<if $n6PetNameQuestioned is false>>\n        [[Ask about the couple's pet|PSAccA2PetName]]\n    <<endif>>\n    <<if $n6HoneymoonCityQuestioned is false>>\n        [[Ask where the couple honeymooned|PSAccA2HoneymoonCity]]\n    <<endif>>\n    <<if $n6ConcernTimingQuestioned is false>>\n        [[Ask when the concern was raised|IFConcernN6Timing]]\n    <<endif>>\n<<else>>\n    The sommelier will only compare private notes in a whisper.\n<<endif>>\n[[Step away|EndNode]]"
    },
    {
      "title": "PSAccA2PetName",
      "tags": "path_phantomspouse",
      "body": "<<if $n6Questioned is false>>\n    <<if $n6PetNameQuestioned is false>>\n        <<markQuestioned n6>>\n        <<set $n6Questioned to true>>\n        <<set $n6PetNameQuestioned to true>>\n        <<recordClue phantom_spouse n6 pet_name psPetMarmalade>>\n        The sommelier says their pet is named Marmalade.\n    <<else>>\n        That question has already been asked.\n    <<endif>>\n<<else>>\n    <<if $n6PetNameQuestioned is false>>\n        <<markQuestioned n6>>\n        <<set $n6PetNameQuestioned to true>>\n        <<recordClue phantom_spouse n6 pet_name psPetMarmalade>>\n        The sommelier says their pet is named Marmalade.\n    <<else>>\n        That question has already been asked.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the sommelier|EndNode]]"
    },
    {
      "title": "PSAccA2HoneymoonCity",
      "tags": "path_phantomspouse",
      "body": "<<if $n6Questioned is false>>\n    <<if $n6HoneymoonCityQuestioned is false>>\n        <<markQuestioned n6>>\n        <<set $n6Questioned to true>>\n        <<set $n6HoneymoonCityQuestioned to true>>\n        <<recordClue phantom_spouse n6 honeymoon_city psCityParis>>\n        The sommelier remembers the couple honeymooned in Paris.\n    <<else>>\n        That question has already been asked.\n    <<endif>>\n<<else>>\n    <<if $n6HoneymoonCityQuestioned is false>>\n        <<markQuestioned n6>>\n        <<set $n6HoneymoonCityQuestioned to true>>\n        <<recordClue phantom_spouse n6 honeymoon_city psCityParis>>\n        The sommelier remembers the couple honeymooned in Paris.\n    <<else>>\n        That question has already been asked.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the sommelier|EndNode]]"
    },
    {
      "title": "IFConcernN6Timing",
      "tags": "path_instabilityframe",
      "body": "<<if $n6Questioned is false>>\n    <<if $n6ConcernTimingQuestioned is false>>\n        <<markQuestioned n6>>\n        <<set $n6Questioned to true>>\n        <<set $n6ConcernTimingQuestioned to true>>\n        <<recordClue instability_frame n6 concern_timing ifConcernTimingAfter>>\n        The sommelier says the concern was raised after the gala toast.\n    <<else>>\n        That question has already been asked.\n    <<endif>>\n<<else>>\n    <<if $n6ConcernTimingQuestioned is false>>\n        <<markQuestioned n6>>\n        <<set $n6ConcernTimingQuestioned to true>>\n        <<recordClue instability_frame n6 concern_timing ifConcernTimingAfter>>\n        The sommelier says the concern was raised after the gala toast.\n    <<else>>\n        That question has already been asked.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the sommelier|EndNode]]"
    },
    {
      "title": "PoisonedCreditAccA2",
      "tags": "path_poisonedcredit",
      "body": "<<setSpeaker n7>>\nThe gala chronicler remembers who stood near the toast, but has no dispatch record to offer.\n[[Ask about the evening's timing|EndNode]]\n[[Leave|EndNode]]"
    },
    {
      "title": "ArbiterJ1Root",
      "tags": "path_instabilityframe",
      "body": "<<setSpeaker j1>>\nMagistrate Orin keeps an objective log of events witnessed directly.\n[[Ask Magistrate Orin to review the room's timeline|ArbiterJ1Anchor]]\n[[Excuse yourself|EndNode]]"
    },
    {
      "title": "ArbiterJ1Anchor",
      "tags": "path_instabilityframe",
      "body": "<<blockPivot instability_frame>>\n<<advanceBeat 1>>\nThe Magistrate's log anchors the facts and blocks the instability pivot.\n[[Thank the Magistrate|EndNode]]"
    },
    {
      "title": "ArbiterJ2Root",
      "tags": "path_poisonedcredit",
      "body": "<<setSpeaker j2>>\nHostess Celeste can seal the official dispatch record before the toast.\n[[Ask Celeste to block the credit pivot|ArbiterJ2Block]]\n[[Excuse yourself|EndNode]]"
    },
    {
      "title": "ArbiterJ2Block",
      "tags": "path_poisonedcredit",
      "body": "<<blockPivot poisoned_credit>>\nCeleste seals the dispatch record, leaving the credit story no safe pivot.\n<<advanceBeat 1>>\n<<endConversation>>"
    },
    {
      "title": "AllyA1Root",
      "tags": "",
      "body": "<<setSpeaker a1>>\nCaptain Rowan offers to keep watch while you question the guests.\n[[Ask Rowan to hold the floor|EndNode]]\n[[Continue mingling|EndNode]]"
    },
    {
      "title": "AllyA2Root",
      "tags": "",
      "body": "<<setSpeaker a2>>\nArchivist Lin is ready to help verify any document you uncover.\n[[Ask Lin to review a record|EndNode]]\n[[Continue mingling|EndNode]]"
    },
    {
      "title": "AccompliceN5Root",
      "tags": "path_borrowedproxy",
      "body": "<<setSpeaker n5>>\nThe canary witness remembers a phrase exchanged near the balcony.\n<<if $n5Questioned is true>>\n    I have already told you what I heard.\n<<endif>>\n<<if $n5CanaryPhraseQuestioned is false>>\n    [[Ask privately for the phrase|BorrowedProxyN5Canary]]\n<<endif>>\n[[Leave|EndNode]]"
    },
    {
      "title": "BorrowedProxyN5Canary",
      "tags": "path_borrowedproxy",
      "body": "<<if $n5Questioned is false>>\n    <<if $n5CanaryPhraseQuestioned is false>>\n        <<markQuestioned n5>>\n        <<set $n5Questioned to true>>\n        <<set $n5CanaryPhraseQuestioned to true>>\n        <<recordClue borrowed_proxy n5 canary_phrase bpCanaryPhrase>>\n        The witness repeats the phrase: red glass before midnight.\n    <<else>>\n        The witness has already given this phrase.\n    <<endif>>\n<<else>>\n    <<if $n5CanaryPhraseQuestioned is false>>\n        <<markQuestioned n5>>\n        <<set $n5CanaryPhraseQuestioned to true>>\n        <<recordClue borrowed_proxy n5 canary_phrase bpCanaryPhrase>>\n        The witness repeats the phrase: red glass before midnight.\n    <<else>>\n        The witness has already given this phrase.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the witness|EndNode]]"
    },
    {
      "title": "AccompliceN9Root",
      "tags": "path_phantomspouse",
      "body": "<<setSpeaker n9>>\nThe travel liaison remembers arranging the couple's honeymoon itinerary.\n<<if $n9Questioned is true>>\n    You have asked me before; I will not repeat my answer.\n<<endif>>\n<<if $n9HoneymoonCityQuestioned is false>>\n    [[Ask privately which city was booked|PSN9HoneymoonCity]]\n<<endif>>\n[[Leave|EndNode]]"
    },
    {
      "title": "PSN9HoneymoonCity",
      "tags": "path_phantomspouse",
      "body": "<<if $n9Questioned is false>>\n    <<if $n9HoneymoonCityQuestioned is false>>\n        <<markQuestioned n9>>\n        <<set $n9Questioned to true>>\n        <<set $n9HoneymoonCityQuestioned to true>>\n        <<recordClue phantom_spouse n9 honeymoon_city psCityVenice>>\n        The liaison says the itinerary listed Venice.\n    <<else>>\n        The liaison has already answered that question.\n    <<endif>>\n<<else>>\n    <<if $n9HoneymoonCityQuestioned is false>>\n        <<markQuestioned n9>>\n        <<set $n9HoneymoonCityQuestioned to true>>\n        <<recordClue phantom_spouse n9 honeymoon_city psCityVenice>>\n        The liaison says the itinerary listed Venice.\n    <<else>>\n        The liaison has already answered that question.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the liaison|EndNode]]"
    },
    {
      "title": "DecoyN8Root",
      "tags": "path_borrowedproxy",
      "body": "<<setSpeaker n8>>\nThe proxy decoy studies your reaction, waiting to see whether you understand the arrangement.\n<<if $dialogueMode is \"whisper\">>\n    [[Offer a private deal to turn the decoy|DecoyN8Flip]]\n<<endif>>\n[[Leave|EndNode]]"
    },
    {
      "title": "DecoyN8Flip",
      "tags": "path_borrowedproxy",
      "body": "<<if $dialogueMode is \"whisper\">>\n    <<blockPivot borrowed_proxy>>\n    The decoy agrees to stop carrying the proxy's fallback story.\n<<else>>\n    The decoy will only discuss the arrangement in private.\n<<endif>>\n<<endConversation>>"
    },
    {
      "title": "DecoyN10Root",
      "tags": "path_phantomdeadline",
      "body": "<<setSpeaker n10>>\nThe courier decoy has seen the payment record and knows who funded the urgent delivery.\n<<if $n10Questioned is true>>\n    I have already answered your question about the payer.\n<<endif>>\n<<if $n10CourierPayerQuestioned is false>>\n    [[Ask privately who paid the courier|PhantomDeadlineN10Payer]]\n<<endif>>\n<<if $dialogueMode is \"whisper\">>\n    [[Ask the decoy to block the corridor story|DecoyN10Flip]]\n<<endif>>\n[[Leave|EndNode]]"
    },
    {
      "title": "PhantomDeadlineN10Payer",
      "tags": "path_phantomdeadline",
      "body": "<<if $n10Questioned is false>>\n    <<if $n10CourierPayerQuestioned is false>>\n        <<markQuestioned n10>>\n        <<set $n10Questioned to true>>\n        <<set $n10CourierPayerQuestioned to true>>\n        <<recordClue phantom_deadline n10 courier_payer pdCourierPayer>>\n        The record names Director Vance as the courier's payer.\n    <<else>>\n        The decoy has already named the payer.\n    <<endif>>\n<<else>>\n    <<if $n10CourierPayerQuestioned is false>>\n        <<markQuestioned n10>>\n        <<set $n10CourierPayerQuestioned to true>>\n        <<recordClue phantom_deadline n10 courier_payer pdCourierPayer>>\n        The record names Director Vance as the courier's payer.\n    <<else>>\n        The decoy has already named the payer.\n    <<endif>>\n<<endif>>\n<<advanceBeat 1>>\n[[Thank the decoy|EndNode]]"
    },
    {
      "title": "DecoyN10Flip",
      "tags": "path_phantomdeadline",
      "body": "<<if $dialogueMode is \"whisper\">>\n    <<blockPivot phantom_deadline>>\n    The decoy agrees to stop reinforcing the corridor story.\n<<else>>\n    The decoy will only discuss the corridor story in private.\n<<endif>>\n<<endConversation>>"
    },
    {
      "title": "EndNode",
      "tags": "",
      "body": "<<endConversation>>"
    }
  ],
  "designTokens": {
    "$schema": "https://www.designtokens.org/tr/2025.10/format/",
    "primitive": {
      "color": {
        "amber": {
          "400": {
            "$type": "color",
            "$value": {
              "colorSpace": "srgb",
              "components": [
                0.9607843137254902,
                0.6196078431372549,
                0.043137254901960784
              ],
              "hex": "#f59e0b"
            }
          }
        },
        "crimson": {
          "500": {
            "$type": "color",
            "$value": {
              "colorSpace": "srgb",
              "components": [
                0.9372549019607843,
                0.26666666666666666,
                0.26666666666666666
              ],
              "hex": "#ef4444"
            }
          }
        },
        "teal": {
          "400": {
            "$type": "color",
            "$value": {
              "colorSpace": "srgb",
              "components": [
                0.17647058823529413,
                0.8313725490196079,
                0.7490196078431373
              ],
              "hex": "#2dd4bf"
            }
          }
        },
        "gold": {
          "400": {
            "$type": "color",
            "$value": {
              "colorSpace": "srgb",
              "components": [
                0.984313725490196,
                0.7490196078431373,
                0.1411764705882353
              ],
              "hex": "#fbbf24"
            }
          }
        },
        "coral": {
          "400": {
            "$type": "color",
            "$value": {
              "colorSpace": "srgb",
              "components": [
                0.984313725490196,
                0.44313725490196076,
                0.5215686274509804
              ],
              "hex": "#fb7185"
            }
          }
        },
        "slate": {
          "400": {
            "$type": "color",
            "$value": {
              "colorSpace": "srgb",
              "components": [
                0.5803921568627451,
                0.6392156862745098,
                0.7215686274509804
              ],
              "hex": "#94a3b8"
            }
          }
        },
        "white": {
          "100": {
            "$type": "color",
            "$value": {
              "colorSpace": "srgb",
              "components": [
                0.9725490196078431,
                0.9803921568627451,
                0.9882352941176471
              ],
              "hex": "#f8fafc"
            }
          }
        }
      }
    },
    "semantic": {
      "mode": {
        "whisper": {
          "$type": "color",
          "$value": "{primitive.color.amber.400}"
        },
        "public": {
          "$type": "color",
          "$value": "{primitive.color.crimson.500}"
        }
      },
      "speaker": {
        "narration": {
          "$type": "color",
          "$value": "{primitive.color.white.100}"
        },
        "ally": {
          "$type": "color",
          "$value": "{primitive.color.teal.400}"
        },
        "arbiter": {
          "$type": "color",
          "$value": "{primitive.color.gold.400}"
        },
        "villain": {
          "$type": "color",
          "$value": "{primitive.color.coral.400}"
        }
      },
      "signal": {
        "seed": {
          "$type": "color",
          "$value": "{primitive.color.slate.400}"
        },
        "corroborate": {
          "$type": "color",
          "$value": "{primitive.color.gold.400}"
        },
        "bait": {
          "$type": "color",
          "$value": "{primitive.color.amber.400}"
        },
        "detonate": {
          "$type": "color",
          "$value": "{primitive.color.crimson.500}"
        }
      }
    },
    "component": {
      "threadWeb": {
        "edgeUnverified": {
          "$type": "color",
          "$value": "{semantic.signal.seed}"
        },
        "edgeContradiction": {
          "$type": "color",
          "$value": "{semantic.signal.detonate}"
        },
        "pivotShield": {
          "$type": "color",
          "$value": "{semantic.speaker.ally}"
        }
      },
      "dialogueModeBadge": {
        "whisperBg": {
          "$type": "color",
          "$value": "{semantic.mode.whisper}"
        },
        "publicBg": {
          "$type": "color",
          "$value": "{semantic.mode.public}"
        }
      }
    },
    "themes": {
      "galaHall": {
        "ambientTint": {
          "$type": "color",
          "$value": {
            "colorSpace": "srgb",
            "components": [
              0.996078431372549,
              0.9529411764705882,
              0.7803921568627451
            ],
            "hex": "#fef3c7"
          }
        }
      },
      "royalCourt": {
        "$extends": "#/themes/galaHall",
        "ambientTint": {
          "$type": "color",
          "$value": {
            "colorSpace": "srgb",
            "components": [
              0.8784313725490196,
              0.9058823529411765,
              1
            ],
            "hex": "#e0e7ff"
          }
        }
      },
      "corporateSummit": {
        "$extends": "#/themes/galaHall",
        "ambientTint": {
          "$type": "color",
          "$value": {
            "colorSpace": "srgb",
            "components": [
              0.8862745098039215,
              0.9098039215686274,
              0.9411764705882353
            ],
            "hex": "#e2e8f0"
          }
        }
      }
    }
  },
  "lookups": {
    "clues": {
      "psPetBiscuit": "Biscuit",
      "psPetTerrier": "Biscuit the terrier",
      "psPetMarmalade": "Marmalade",
      "psCityParis": "Paris",
      "psCityVenice": "Venice",
      "pcDispatchTimestamp": "The dispatch log is timestamped after the joint-save report.",
      "ifConcernSourceHallway": "The concern began with a private hallway conversation.",
      "ifConcernSourceVance": "Director Vance first raised the concern.",
      "ifConcernTimingBefore": "The concern was raised three days before the gala.",
      "ifConcernTimingAfter": "The concern was raised after the gala toast.",
      "bpCanaryPhrase": "Red glass before midnight.",
      "pdCourierPayer": "Paid by Director Vance."
    }
  }
};
  if (typeof module === 'object' && module.exports) module.exports = data;
  root.CounterplotData = data;
})(globalThis);
