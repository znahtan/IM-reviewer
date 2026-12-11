// Voice lines: [Japanese text spoken by the voice, English subtitle].
// Clip files: assets/audio/voice/<kind><index>.mp3 - regenerate with tools/make_voice.py
// The LAST line of 'right' and 'wrong' plays more often (40%).
const LINES = {
  "start": [
    [
      "がんばって、先輩！",
      "Do your best, senpai!"
    ],
    [
      "よーし、始めよう！",
      "Alright, let's start!"
    ],
    [
      "一緒にがんばろうね！",
      "Let's work hard together!"
    ]
  ],
  "right": [
    [
      "やったー！正解！",
      "Yay! Correct!"
    ],
    [
      "すごーい！",
      "Amazing!"
    ],
    [
      "さすが先輩！",
      "As expected of senpai!"
    ],
    [
      "えへへ、完璧だね！",
      "Ehehe, perfect!"
    ],
    [
      "いいね、その調子！",
      "Nice, keep it up!"
    ],
    [
      "グッドボーイ！",
      "Good boy!"
    ]
  ],
  "wrong": [
    [
      "えー？違うよぉ！",
      "Ehh? That's wrong!"
    ],
    [
      "もう、ちゃんと読んで！",
      "Geez, read it properly!"
    ],
    [
      "ばか…もう一回！",
      "Dummy... one more time!"
    ],
    [
      "惜しい！もう一回ね！",
      "So close! Try again!"
    ],
    [
      "ふんっ！",
      "Hmmp!"
    ]
  ],
  "end": [
    [
      "おめでとう！よくできました！",
      "Congrats! Well done!"
    ],
    [
      "すごいよ先輩！大好き！",
      "You're amazing, senpai! I love it!"
    ]
  ]
};
