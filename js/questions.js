(function (root) {
  const DAYS = [
    [
      {
        q: 'Name any character from Chiikawa',
        a: {
          dirt: ['Chiikawa'],
          sprout: ['Hachiware|hachi|xiao ba'],
          clover: ['Usagi'],
          dandelion: ['Momonga', 'Kurimanju|kuri manju|kuri-manjū', 'Rakko'],
          daikon: ['Shisa|shiisaa|shisaa', 'Furuhonya|kani-chan|kani chan|kani', 'Ramen no Yoroi-san|ramen yoroi|ramen no yoroi', 'Pochette no Yoroi-san|pochette yoroi|pochette no yoroi', 'Rōdō no Yoroi-san|rodo no yoroi|roudou no yoroi|rodo yoroi|labor yoroi', 'Anoko|ano ko|grey no ko|gray no ko', 'Dekatsuyo|deka tsuyo', 'Midori', 'Pinku', 'Shiro', 'Murasaki', 'Muchauma-man|muchaumaman|muchauma man'],
          golden: 'Chiikabu|kabutomushi|chii kabu',
        },
      },
      {
        q: 'Name a job the little critters take on to earn money',
        a: {
          dirt: ['Weeding|weed pulling|pulling weeds|kusamushiri|grass pulling|weeds|pulling grass'],
          sprout: ['Monster hunting|hunting|subjugation|tobatsu|toubatsu|hunting monsters|fighting monsters|monster subjugation'],
          clover: ['Working at the ramen shop|ramen shop|ramen|rou|part timer|ramen restaurant'],
          dandelion: ['Selling used books|bookseller|used bookstore|selling books|bookstore|book shop', 'Sticking stickers|stickers|sticker job|sticker sticking|putting on stickers'],
          daikon: ['Making pajamas|sewing|crafting|making costumes|selling pajamas', 'Night gathering|gathering|foraging|collecting|picking things'],
          golden: 'Labeling lemons|lemon labeling|lemon factory|stickers on lemons|labeling|putting labels on lemons|lemon stickers',
        },
      },
      {
        q: 'Name an animal one of the characters looks like',
        a: {
          dirt: ['Cat|cats|kitty'],
          sprout: ['Rabbit|bunny|rabbits|hare'],
          clover: ['Mouse|mice|rat'],
          dandelion: ['Hamster|hamsters', 'Flying squirrel|squirrel', 'Sea otter|otter'],
          daikon: ['Honey badger|badger', 'Rhinoceros beetle|beetle|rhino beetle', 'Spider', 'Pig', 'Cow|bull', 'Lion dog|guardian lion|lion'],
          golden: 'Naked mole rat|mole rat|naked mole-rat',
        },
      },
      {
        q: 'Name a food or drink that shows up in Chiikawa',
        a: {
          dirt: ['Ramen|noodles'],
          sprout: ['Beer|alcohol|sake|booze'],
          clover: ['Sweets|dessert|desserts|cake|pudding|candy|snacks', 'Curry|curry rice'],
          dandelion: ['Yogurt|muchauma yogurt|yoghurt', 'Sushi', 'Takoyaki', 'Yakult'],
          daikon: ['Instant ramen|cup noodles|cup ramen', 'Lemons|lemon', 'Chestnut bun|kuri manju|manju', 'Sukiyaki', 'Ketchup pasta|pasta|spaghetti', 'Coffee'],
          golden: 'Charumera|charumera ramen',
        },
      },
      {
        q: 'Name a sound or catchphrase a character says',
        a: {
          dirt: ['Ura|uraa|urah'],
          sprout: ['Yaha|yahaa', 'Una|unaa'],
          clover: ['Yada|iya|iyada', 'Oi|oii|oy'],
          dandelion: ['Fu (Chiikawa)|fu|fuu', 'Huh? (Usagi)|huh', 'Wa (Chiikawa)|wa|waa|waaa'],
          daikon: ['Nantoka nare|nantoka naare|nantoka naru', 'Tsutsu ura ura|tsutsuuraura|tsutsu uraura', 'Pururu|purururu|pururururu|lulu|lululu', 'Puruya|purya|pruya', 'Fui|fuii', 'Ulalala|urarara|ulalalala|uraurara'],
          golden: "Haa (Kurimanju's sigh)|haa|hah|haaa|sigh",
        },
      },
      {
        q: 'Name a place in the Chiikawa world',
        a: {
          dirt: ["Chiikawa's house|house|home|chiikawas house"],
          sprout: ["Hachiware's cave|cave|hachiwares cave"],
          clover: ['The ramen shop Rou|rou|ramen shop|ramen restaurant|ramen'],
          dandelion: ['The island|island|mermaid island|siren island', 'The job booth|job booth|job board|labor booth|labor board'],
          daikon: ['The used bookstore|bookstore|used book store|book shop|furuhonya', 'Wakidokoro (food spots)|wakidokoro|food spawn spots|snack spots', 'Marron glace forest|marron glace|chestnut forest'],
          golden: 'The lemon factory|lemon factory|factory|lemon labeling factory',
        },
      },
      {
        q: 'Name something Hachiware is known for',
        a: {
          dirt: ['The split cat pattern|cat|split face|hachiware pattern|bicolor|pattern|split pattern'],
          sprout: ['Living in a cave|cave|lives in a cave'],
          clover: ['Being optimistic|optimistic|positive|cheerful|friendly|sociable|talkative|talking'],
          dandelion: ['Photography|camera|photos|photographer|taking pictures', 'Guitar|playing guitar|singing'],
          daikon: ['Charumera instant ramen|charumera|instant ramen|cup noodles'],
          golden: 'Being first named Ikeya|ikeya|original name ikeya',
        },
      },
    ],
    [
      {
        q: 'Name something Usagi is known for',
        a: {
          dirt: ['Saying "Ura"|ura|uraa'],
          sprout: ['Saying "Yaha"|yaha', 'Saying "Una"|una|unaa', 'Saying "Oi"|oi|oii|oy'],
          clover: ['Saying "Huh?"|huh|ha', 'Causing chaos|chaos|chaotic|troublemaker|crazy|wild|energetic|eccentric|weird'],
          dandelion: ['Being a foodie|foodie|eating|food|eats a lot', 'Saying "Tsutsu ura ura"|tsutsu ura ura|tsutsuuraura', 'Saying "Pururu"|pururu|purururu|pururururu|lulu|lululu', 'Saying "Puruya"|puruya|purya|pruya', 'Saying "Fui"|fui|fuii', 'Saying "Ulalala"|ulalala|urarara|ulalalala|uraurara'],
          daikon: ['Nobody knows where it lives|mysterious home|unknown home|homeless', 'Being strong|strong|fighting|good fighter', 'Being first named Donki|donki'],
          golden: 'A higher weeding level|level 3|level 2|grade 3|grade 2|3rd grade|2nd grade|third grade|second grade|3 kyu|2 kyu|higher level',
        },
      },
      {
        q: 'Name a genre or mood that fits Chiikawa',
        a: {
          dirt: ['Cute|kawaii'],
          sprout: ['Comedy|funny'],
          clover: ['Slice of life|slice-of-life|healing|iyashikei|cozy'],
          dandelion: ['Fantasy|adventure'],
          daikon: ['Dark fantasy|dark|horror|tragic|sad'],
          golden: 'Seinen',
        },
      },
      {
        q: 'Name a monster or chimera from the series',
        a: {
          dirt: ['Chimera|chimeras|kimera|monster|monsters'],
          sprout: ['Anoko|ano ko|that kid'],
          clover: ['Dekatsuyo|deka tsuyo'],
          dandelion: ['Kabutomushi the mimic|kabutomushi|chiikabu|mimic|beetle'],
          daikon: ['Mermaids|mermaid|siren|sirens'],
          golden: 'The giant bird chimera|bird|bird chimera|giant bird',
        },
      },
      {
        q: 'Name a brand, company or artist Chiikawa has teamed up with',
        a: {
          dirt: ['Sanrio'],
          sprout: ["McDonald's|mcdonalds|happy meal|mcd"],
          clover: ['Ariana Grande|ariana'],
          dandelion: ['Converse'],
          daikon: ['Hong Kong MTR|mtr|hong kong tram|tram'],
          golden: 'Hankyu',
        },
      },
      {
        q: 'Name something Chiikawa (the character) is known for',
        a: {
          dirt: ['Crying|cries a lot|cries|tears|crybaby'],
          sprout: ['Being shy|shy|timid|scared|coward|cowardly|anxious|nervous'],
          clover: ['Being small and cute|small|cute|kawaii|tiny'],
          dandelion: ['Saying "Yada"|yada|iya'],
          daikon: ['Winning its house in a lottery|lottery|house lottery|yogurt lottery|muchauma yogurt', 'Passing weeding on the third try|three tries|third try|weeding exam'],
          golden: 'Being first named Nitori|nitori',
        },
      },
      {
        q: 'Name an outfit or costume worn in Chiikawa',
        a: {
          dirt: ['Pajamas|pajama|pyjamas'],
          sprout: ['Armor|armour|yoroi'],
          clover: ['Santa outfit|santa|santa suit|christmas'],
          dandelion: ["Rakko's cape|cape|white cape"],
          daikon: ['Crab claw headband|crab headband|crab claws|headband', 'Sushi costume|sushi'],
          golden: 'Magical girl outfit|magical girl',
        },
      },
      {
        q: 'Name a character whose name is just a Japanese word for what it is',
        a: {
          dirt: ['Usagi (rabbit)|usagi'],
          sprout: ['Momonga (flying squirrel)|momonga'],
          clover: ['Rakko (sea otter)|rakko'],
          dandelion: ['Shisa (guardian lion)|shisa|shiisaa', 'Hachiware (cat pattern)|hachiware'],
          daikon: ['Kabutomushi (beetle)|kabutomushi', 'Kurimanju (chestnut bun)|kurimanju|kuri manju', 'Midori (green)|midori', 'Pinku (pink)|pinku', 'Shiro (white)|shiro', 'Murasaki (purple)|murasaki'],
          golden: 'Furuhonya (used bookstore)|furuhonya',
        },
      },
    ],
    [
      {
        q: 'Name something Rakko is known for',
        a: {
          dirt: ['Being the top monster hunter|top hunter|strongest|number one|best hunter|top ranking|ranked first|number 1|hunting'],
          sprout: ['Being a sea otter|sea otter|otter'],
          clover: ['The sword|sword|broadsword|blade'],
          dandelion: ['The scar|scar|cross scar|scar over eye', 'Teaching Hachiware|mentor|teacher|sensei|training hachiware|teaches hachiware|training chiikawa|mentoring chiikawa'],
          daikon: ['The white cape|cape|white cape', 'Loving sweets|sweets|desserts|dessert'],
          golden: 'Singing while driving|sings while driving|singing in the car|driving|car',
        },
      },
      {
        q: 'Name something Kurimanju is known for',
        a: {
          dirt: ['Drinking beer|beer|alcohol|drinking|sake|booze'],
          sprout: ['Being named after a chestnut bun|chestnut bun|chestnut|kuri manju|manju'],
          clover: ['The big sigh after a sip|sigh|haa|breath|exhale'],
          dandelion: ['Looking like a honey badger|honey badger|badger'],
          daikon: ['Having a drinking license|drinking license|license|alcohol license', 'Getting food from Shisa|shisa'],
          golden: 'Being voiced by Takayuki Asai|takayuki asai|asai',
        },
      },
      {
        q: 'Name anything from the weeding exam story',
        a: {
          dirt: ['Weeding|weeds|pulling weeds|kusamushiri|grass'],
          sprout: ['Level 5|fifth grade|grade 5|5th grade|5 kyu|level five'],
          clover: ['Hachiware passed first try|hachiware|first try'],
          dandelion: ['Chiikawa passed too|chiikawa'],
          daikon: ['It took Chiikawa three tries|three tries|third try|three attempts|3 tries'],
          golden: 'Usagi already had a higher level|usagi|level 3|level 2|third grade|second grade|grade 3|grade 2|3 kyu|2 kyu',
        },
      },
      {
        q: 'Name a friend of Chiikawa',
        a: {
          dirt: ['Hachiware'],
          sprout: ['Usagi'],
          clover: ['Momonga'],
          dandelion: ['Kurimanju|kuri manju', 'Rakko'],
          daikon: ['Shisa|shiisaa', 'Furuhonya|kani-chan|kani chan', 'Pochette no Yoroi-san|pochette|pochette yoroi', 'Grey no Ko|anoko|ano ko|gray no ko'],
          golden: 'Kabutomushi (a fake friend)|kabutomushi|chiikabu|beetle',
        },
      },
      {
        q: 'Name a hobby or passion one of the characters has',
        a: {
          dirt: ['Drinking (Kurimanju)|drinking|beer|alcohol'],
          sprout: ['Photography (Hachiware)|photography|photos|camera|taking pictures'],
          clover: ['Singing and dancing (Pajama Parties)|singing|dancing|music|idols|singing and dancing'],
          dandelion: ['Eating (Usagi)|eating|food'],
          daikon: ['Crafting (Pochette no Yoroi-san)|crafting|sewing|making pajamas|crafts', 'Reading (Furuhonya)|reading|books', 'Driving (Rakko)|driving'],
          golden: 'Studying liquor (Shisa)|studying liquor|studying alcohol|studying',
        },
      },
      {
        q: 'Name a company that publishes, animates or airs Chiikawa',
        a: {
          dirt: ['Kodansha'],
          sprout: ['Fuji TV|fuji|fuji television', 'Twitter / X|twitter|x'],
          clover: ['Mezamashi TV|mezamashi', 'YouTube'],
          dandelion: ['Doga Kobo|dogakobo'],
          daikon: ['Sentai Filmworks|sentai', 'HIDIVE', 'Morning magazine|morning', 'Spiralcute'],
          golden: 'Cypic',
        },
      },
      {
        q: 'Name a Japanese word you could learn from Chiikawa',
        a: {
          dirt: ['Kawaii (cute)|kawaii'],
          sprout: ['Usagi (rabbit)|usagi'],
          clover: ['Chiisai (small)|chiisai|chiisakute|chiisaku'],
          dandelion: ['Kusamushiri (weeding)|kusamushiri'],
          daikon: ['Yoroi (armor)|yoroi', 'Tōbatsu (subjugation)|tobatsu|toubatsu', 'Yatsu (guy, thing)|yatsu', 'Nanka (somehow)|nanka'],
          golden: 'Rōdō (labor)|rodo|roudou|roudo',
        },
      },
    ],
    [
      {
        q: 'Name something Momonga is known for',
        a: {
          dirt: ['Flying|flying squirrel|squirrel|can fly|flies'],
          sprout: ['Acting cute|cute|wants to be pampered|spoiled|pampered|acting cute'],
          clover: ['Throwing tantrums|tantrums|diva|naughty|bratty|brat|mischievous|troublemaker'],
          dandelion: ['Copying Chiikawa|copying|imitates chiikawa|mimics chiikawa|copies chiikawa'],
          daikon: ['The body swap with Dekatsuyo|body swap|swap|dekatsuyo|swapped bodies', 'Giving Furuhonya the crab headband|crab headband|headband|furuhonya'],
          golden: 'A witch did the swap|witch',
        },
      },
      {
        q: 'Name something Shisa is known for',
        a: {
          dirt: ['Working at the ramen shop|ramen|ramen shop|rou'],
          sprout: ['Coming from Okinawa|okinawa|okinawan|shisa statue|guardian lion|lion dog|ryukyu'],
          clover: ['Working hard|hard worker|hardworking|works hard|diligent|studious'],
          dandelion: ['Super Part-Timer|super part timer|part timer|part time'],
          daikon: ['Apprentice of Ramen no Yoroi-san|apprentice|ramen no yoroi|ramen yoroi', 'Feeding Kurimanju|kurimanju|kuri manju', 'Studying for a drinking license|drinking license|license|studying liquor'],
          golden: 'Speaking Miyakoan|miyakoan|miyako|dialect|miyako dialect',
        },
      },
      {
        q: 'Name anything to do with the ramen shop Rou',
        a: {
          dirt: ['Ramen|noodles'],
          sprout: ['Shisa'],
          clover: ['Ramen no Yoroi-san|ramen yoroi|ramen no yoroi|yellow armor'],
          dandelion: ['Super Part-Timer|super part timer|part timer'],
          daikon: ['Being an apprentice|apprentice'],
          golden: 'Inspired by Ramen Jiro|ramen jiro|jiro',
        },
      },
      {
        q: 'Name a character who passed a test or holds a license',
        a: {
          dirt: ['Hachiware (weeding Level 5)|hachiware'],
          sprout: ['Chiikawa (weeding Level 5)|chiikawa'],
          clover: ['Kurimanju (drinking license)|kurimanju|kuri manju'],
          dandelion: ['Shisa (Super Part-Timer)|shisa|shiisaa'],
          golden: 'Usagi (higher weeding level)|usagi',
        },
      },
      {
        q: 'Name an item a character carries or is known for',
        a: {
          dirt: ['Pochette|pouch|bag|purse|pink pouch'],
          sprout: ["Rakko's sword|sword|broadsword", 'Sasumata|spear|pitchfork|fork|weapon'],
          clover: ["Hachiware's camera|camera", "Hachiware's guitar|guitar"],
          dandelion: ['Armor|armour'],
          daikon: ['Cape|white cape', 'Crab claw headband|crab headband|headband|crab claws'],
          golden: "The face on Rakko's sword hilt|face on the hilt|hilt face|face insignia|insignia",
        },
      },
      {
        q: 'Name a character who works at a shop or booth',
        a: {
          dirt: ['Shisa|shiisaa'],
          sprout: ['Ramen no Yoroi-san|ramen yoroi|ramen no yoroi'],
          clover: ['Furuhonya|kani-chan|kani chan'],
          dandelion: ['Rōdō no Yoroi-san|rodo no yoroi|roudou no yoroi|rodo yoroi|labor yoroi'],
          daikon: ['Pochette no Yoroi-san|pochette|pochette yoroi'],
          golden: 'Grey no Ko (lemon factory)|grey no ko|gray no ko|anoko|ano ko',
        },
      },
      {
        q: 'Name someone who sings or makes music in or for Chiikawa',
        a: {
          dirt: ['The Pajama Parties|pajama parties|pajama party'],
          sprout: ['Ariana Grande|ariana'],
          clover: ['Midori'],
          dandelion: ['Pinku', 'Murasaki', 'Shiro'],
          daikon: ['Rakko (sings while driving)|rakko'],
          golden: 'Shugo Tokumaru (anime composer)|shugo tokumaru|tokumaru',
        },
      },
    ],
    [
      {
        q: 'Name something about Furuhonya',
        a: {
          dirt: ['Fans call it Kani-chan|kani-chan|kani chan|kanichan|crab|kani'],
          sprout: ['Sells used books|books|used books|bookstore|used bookstore|bookseller'],
          clover: ['Being pink|pink'],
          dandelion: ['The crab claw headband|headband|crab headband|crab claws'],
          daikon: ['Looking like a naked mole rat|naked mole rat|mole rat', 'Being friends with Momonga|momonga'],
          golden: 'Starting out faceless in the background|faceless|no face|background character',
        },
      },
      {
        q: 'Name anything to do with the Pajama Parties',
        a: {
          dirt: ['Pajamas|pajama|pyjamas'],
          sprout: ['Midori|green'],
          clover: ['Pinku|pink'],
          dandelion: ['Murasaki|purple', 'Shiro|white', 'Singing and dancing|singing|dancing|idols|music'],
          daikon: ['Kidnapped by a bird chimera|kidnapped|bird|bird chimera', 'The main trio filled in|substitutes|chiikawa|hachiware|usagi', 'A music festival|festival|music festival'],
          golden: '"Pajama Parties no Uta"|pajama parties no uta|their song|theme song',
        },
      },
      {
        q: 'Name a colour of pajamas or armor worn in Chiikawa',
        a: {
          dirt: ['Pink (Pinku)|pink'],
          sprout: ['Green (Midori)|green'],
          clover: ['Purple (Murasaki)|purple'],
          dandelion: ['White (Shiro)|white'],
          daikon: ['Yellow (Ramen no Yoroi-san)|yellow', 'Silver (Pochette no Yoroi-san)|silver'],
          golden: 'Grey (Rōdō no Yoroi-san)|grey|gray',
        },
      },
      {
        q: 'Name a Yoroi-san (armor person) or something they do',
        a: {
          dirt: ['Ramen no Yoroi-san|ramen yoroi|ramen no yoroi|ramen'],
          sprout: ['Pochette no Yoroi-san|pochette|pochette yoroi|pochette no yoroi'],
          clover: ['Rōdō no Yoroi-san|rodo|roudou|labor yoroi|labor|rodo no yoroi|roudou no yoroi'],
          dandelion: ['Making pajamas and costumes|pajamas|costumes|crafts'],
          daikon: ['Running the job booth|job booth|jobs|job board', 'Wearing armor|armor|armour'],
          golden: 'Yoshitsugu Matsuoka (Ramen no Yoroi-san)|yoshitsugu matsuoka|matsuoka',
        },
      },
      {
        q: 'Name something about Pochette no Yoroi-san',
        a: {
          dirt: ['Makes pajamas|pajamas|sells pajamas|makes pajamas'],
          sprout: ['The pink pouch|pouch|pochette|bag|pink pouch'],
          clover: ['Crafting|crafts|sewing|handmade|costumes|makes costumes'],
          dandelion: ['Silver armor|silver|armor'],
          daikon: ['Made the crab headband|crab headband|headband', 'Loves cute things|cute things|cute', 'Friends with the other Yoroi-san|friends|yoroi friends'],
          golden: 'Voiced by Tomokazu Sugita|tomokazu sugita|sugita',
        },
      },
      {
        q: 'Name something the main trio do together',
        a: {
          dirt: ['Weeding|pulling weeds|weeds'],
          sprout: ['Hunting monsters|hunting|monster hunting|subjugation|fighting'],
          clover: ['Eating|food|meals|snacks'],
          dandelion: ['Going for ramen|ramen|rou'],
          daikon: ['Going to the island|island|trip to the island|beach'],
          golden: 'Filling in for the Pajama Parties|pajama parties|singing|dancing|performing',
        },
      },
      {
        q: 'Name something about Rōdō no Yoroi-san',
        a: {
          dirt: ['Runs the job booth|job booth|jobs|job board|labor|work'],
          sprout: ['Grey armor|gray armor|grey|gray|armor|knight'],
          clover: ['Hands out weeding jobs|weeding|hunting jobs'],
          dandelion: ["Gets caught in Momonga's mischief|momonga|mischief"],
          golden: 'Voiced by Hiroki Tōchi|hiroki tochi|tochi',
        },
      },
    ],
    [
      {
        q: 'Name anything from the story of Anoko',
        a: {
          dirt: ['Became a chimera|chimera|monster'],
          sprout: ['The lemon factory|lemon factory|lemon|factory|lemon labeling'],
          clover: ['Once called Grey no Ko|grey no ko|gray no ko|grey kid|gray kid'],
          dandelion: ['Worked with Chiikawa|chiikawa|coworker'],
          daikon: ['Hangs out with Dekatsuyo|dekatsuyo', 'Eats critters|eats|eating critters', 'Remembers its old life|remembers'],
          golden: 'Glad to be stronger now|stronger|happy to be strong|glad to be strong',
        },
      },
      {
        q: 'Name something about Kabutomushi',
        a: {
          dirt: ['Rhinoceros beetle|beetle|rhino beetle'],
          sprout: ['A mimic monster|mimic|fake friend|monster|mimic monster'],
          clover: ['Nicknamed Chiikabu|chiikabu'],
          dandelion: ['Lures critters to eat them|eats critters|lures|trap'],
          golden: 'Voiced by Kentaro Tone|kentaro tone|tone',
        },
      },
      {
        q: 'Name something about Dekatsuyo',
        a: {
          dirt: ['A chimera|chimera|monster'],
          sprout: ['Looks like a spider|spider|furry spider'],
          clover: ['Swapped bodies with Momonga|momonga|body swap|swap'],
          dandelion: ['Name means "big strong"|big strong|big and strong'],
          daikon: ['Hangs out with Anoko|anoko|ano ko', 'Usually gentle|docile|gentle|calm'],
          golden: 'Voiced by Taiki Yamashita|taiki yamashita|yamashita',
        },
      },
      {
        q: 'Name a character or creature that turned out not to be what it seemed',
        a: {
          dirt: ['Kabutomushi|chiikabu|beetle'],
          sprout: ['Momonga (body swap)|momonga'],
          clover: ['Anoko (once a critter)|anoko|ano ko|grey no ko'],
          dandelion: ['Dekatsuyo'],
          daikon: ['Furuhonya (faceless at first)|furuhonya|kani-chan|kani chan'],
          golden: 'The mermaids|mermaids|mermaid|siren|sirens',
        },
      },
      {
        q: 'Name a danger the little critters face',
        a: {
          dirt: ['Monsters|monster'],
          sprout: ['Chimeras|chimera|kimera'],
          clover: ['Monster hunting jobs|hunting|subjugation|monster hunting'],
          dandelion: ['Kabutomushi|mimic|chiikabu', 'Anoko'],
          daikon: ['Mermaids|sirens|mermaid|siren', 'The bird chimera|bird|giant bird|bird chimera', 'The witch|witch'],
          golden: 'Turning into a chimera|becoming a chimera|transformation|transforming',
        },
      },
      {
        q: 'Name a character with a scar or a missing ear',
        a: {
          dirt: ['Rakko'],
          sprout: ['Pinku|pink'],
          clover: ['Shiro|white'],
          golden: 'Murasaki|purple',
        },
      },
      {
        q: "Name a feature that makes a character's look stand out",
        a: {
          dirt: ["Hachiware's split pattern|split pattern|split face|pattern|hachiware pattern"],
          sprout: ["Rakko's scar|scar|cross scar"],
          clover: ["Furuhonya's crab headband|crab headband|headband|crab claws"],
          dandelion: ["Chiikawa's teardrop tail|tail|teardrop tail", "Chiikawa's round ears|ears|round ears|little ears"],
          daikon: ["Midori's cow horns|horns|cow horns", 'A missing ear|missing ear|lost ear|one ear'],
          golden: "Shiro's shark-fin horn|shark fin|shark fin horn|fin",
        },
      },
    ],
    [
      {
        q: 'Name something about the movie Chiikawa the Movie',
        a: {
          dirt: ['Mermaids|mermaid'],
          sprout: ['An island|island|mermaid island'],
          clover: ['The Secret of the Mermaid Island|secret of the mermaid island|secret of mermaid island|ningyo no shima'],
          dandelion: ['Came out July 2026|july 2026|2026|july'],
          daikon: ['Based on the Siren Arc|siren arc|sirens|siren', 'Written by Nagano|nagano', 'Made by Cypic|cypic'],
          golden: 'Directed by Kei Oikawa|kei oikawa|oikawa',
        },
      },
      {
        q: 'Name something about how Chiikawa got started',
        a: {
          dirt: ['Posted on Twitter / X|twitter|x|tweets|social media'],
          sprout: ['Created by Nagano|nagano'],
          clover: ['Started in 2020|2020|january 2020'],
          dandelion: ['Picked up by Kodansha|kodansha'],
          daikon: ['Early names Nitori, Ikeya and Donki|nitori|ikeya|donki|original names'],
          golden: 'A May 2017 tweet|2017|may 2017|2017 tweet',
        },
      },
      {
        q: 'Name a real-world Chiikawa shop, attraction or product',
        a: {
          dirt: ['Plushies|plush|plushie|stuffed animals|plush toys|keychains|keychain|gacha'],
          sprout: ['Chiikawa Land|chiikawa land'],
          clover: ['Chiikawa Market|chiikawa market|online store'],
          dandelion: ['Chiikawa Pocket|mobile game|game', 'Happy Meal stickers|happy meal|stickers|mcdonalds'],
          daikon: ['The Hong Kong MTR tram|mtr|tram', 'Converse shoes|converse|shoes|sneakers'],
          golden: 'Chiikawa Park in Tokyo|chiikawa park',
        },
      },
      {
        q: 'Name a big milestone for the Chiikawa series',
        a: {
          dirt: ['An anime|anime|anime adaptation|tv anime'],
          sprout: ['A movie|movie|film|the movie'],
          clover: ['Millions of copies sold|5 million|million copies|5 million copies|bestseller'],
          dandelion: ['A mobile game|chiikawa pocket|game'],
          daikon: ['Kodansha Manga Award nomination|kodansha manga award|nominated', 'An English dub|english dub|dub'],
          golden: 'Japan Cartoonists Association Award|cartoonists association award|japan cartoonists association|jca award',
        },
      },
      {
        q: 'Name a place you can watch or read Chiikawa',
        a: {
          dirt: ['Twitter / X|twitter|x'],
          sprout: ['YouTube'],
          clover: ['Fuji TV (Mezamashi TV)|fuji tv|mezamashi|mezamashi tv|fuji'],
          dandelion: ['Manga volumes|manga|tankobon|books|volumes'],
          daikon: ['HIDIVE', 'Amasian TV|amasian'],
          golden: 'Morning magazine|morning',
        },
      },
      {
        q: 'Name a kind of official Chiikawa merch',
        a: {
          dirt: ['Plushies|plush|plushie|stuffed animal|stuffed animals|plush toy|plush toys|plushy'],
          sprout: ['Keychains|keychain|keyring|charm|charms|mascot charm'],
          clover: ['Stickers|sticker'],
          dandelion: ['Clothes|clothing|shirt|shirts|t-shirt|hoodie|socks', 'Phone cases|phone case|case'],
          daikon: ['Gacha|capsule toys|blind box|blind boxes|figures|figure', 'Converse shoes|converse|shoes|sneakers', 'Sushi series|sushi'],
          golden: 'Lailai restaurant series|lailai',
        },
      },
      {
        q: 'Name a character who is not one of the main trio',
        a: {
          dirt: ['Momonga'],
          sprout: ['Kurimanju|kuri manju|kuri-manju', 'Rakko'],
          clover: ['Shisa|shiisaa|shisaa'],
          dandelion: ['Furuhonya|kani-chan|kani chan|kani', 'Ramen no Yoroi-san|ramen yoroi|ramen no yoroi', 'Pochette no Yoroi-san|pochette yoroi|pochette no yoroi', 'Rōdō no Yoroi-san|rodo no yoroi|roudou no yoroi|rodo yoroi|labor yoroi'],
          daikon: ['Anoko|ano ko|grey no ko|gray no ko', 'Dekatsuyo|deka tsuyo', 'Kabutomushi|chiikabu', 'Midori', 'Pinku', 'Shiro', 'Murasaki'],
          golden: 'Muchauma-man|muchaumaman|muchauma man',
        },
      },
    ],
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = DAYS;
  else (root.KD = root.KD || {}).QUESTIONS = DAYS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
