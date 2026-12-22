# ヒロキック公式サイト

YouTubeやSNSから来た人の「玄関」になるページです。
HTML・CSS・JavaScriptだけで動きます。組み立て（ビルド）は要りません。

## よくある直し方

文と数字は、ぜんぶ `index.html` に入っています。

| やりたいこと | 直す所 |
|---|---|
| 最初の画面の文を変える | `class="lead"` の行 |
| 記録の数字を変える | `id="usual"`（ふだん）、`id="best"`（大会）、`id="goal"`（目標）。目盛りと「あと◯yd」は自動で変わります |
| 1日の場面の文を変える | `<li data-icon="…">` の中の `<h3>`（ボタンの言葉）と `<p>`（説明） |
| 実験ノートを出す | 「実験ノート」の所の文を書き換えて、`hidden` という1語を消す |
| 実験ノートを増やす | `<li>` から `</li>` までを複製して、文を書き換える |
| リンク先を変える | 古いURLで検索して、出てきた所をぜんぶ直す（`index.html` と `_redirects`） |
| 色や余白を変える | `assets/css/style.css` のいちばん上（`:root` の中） |

新しい漢字を使っても、書体は自動で追いかけるので、何もしなくて大丈夫です。

## 確かめ方と公開

1. `index.html` をダブルクリックすると、自分のパソコンだけで見られます。
2. GitHubの `main` に入れると、少しして https://hirokick-site.pages.dev/ に自動で出ます。

## ファイルの地図

```text
index.html       玄関のページ（文と数字はここ）
404.html         ページが見つからないときの画面
_redirects       短いURLの転送表（/youtube /note /line /instagram）
robots.txt       検索エンジンへの案内
sitemap.xml      検索エンジンに渡すページの一覧
assets/css/      見た目
assets/js/       動き
assets/img/      ドット絵と、SNSで共有したときに出る画像（ogp.png）
```

## 気をつけること

- このリポジトリに入れた物は、だれでも見られます。パスワード、個人のメールアドレス、下書き、人の作った画像は入れません。
- `.gitignore` に書いたファイルは送られません。ただし、GitHubの画面へ手でドラッグして上げるときは効きません。
- 独自ドメインにしたら、`hirokick-site.pages.dev` を検索して、`index.html`・`sitemap.xml`・`robots.txt` のURLをぜんぶ書き換えます。
