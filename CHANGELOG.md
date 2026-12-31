# Changelog

## 0.1.0 (2026-12-31)


### Features

* **pages:** follow the browser's dark preference behind dark-mode ([#14](https://github.com/the-roganator/cv-worlds-worst-website/issues/14)) ([0e8a8b8](https://github.com/the-roganator/cv-worlds-worst-website/commit/0e8a8b84da822f12d640941b9d18011d0083d4d3))
* the World's Worst Website ([283a09d](https://github.com/the-roganator/cv-worlds-worst-website/commit/283a09de078ea5bd3a8ec8e4147bc99c89cc4e83))


### Bug Fixes

* **about:** point the camera link at /products/camera ([#186](https://github.com/the-roganator/cv-worlds-worst-website/issues/186)) ([bebe061](https://github.com/the-roganator/cv-worlds-worst-website/commit/bebe061277d0511d13f370fe00d23a61802c5c29))
* **build:** read Syft's version from its one pin, which Dependabot moves ([#36](https://github.com/the-roganator/cv-worlds-worst-website/issues/36)) ([8a9664a](https://github.com/the-roganator/cv-worlds-worst-website/commit/8a9664a7407c87f10ca96638f13619f078c9d064))
* **build:** run Syft from its pinned image by digest in the signing job ([#136](https://github.com/the-roganator/cv-worlds-worst-website/issues/136)) ([489ecf0](https://github.com/the-roganator/cv-worlds-worst-website/commit/489ecf0b8c71f9f98ef807f81bd6321000746da5))
* **catalogue:** leave the viewed product out of also considered ([#27](https://github.com/the-roganator/cv-worlds-worst-website/issues/27)) ([0c8e9a1](https://github.com/the-roganator/cv-worlds-worst-website/commit/0c8e9a1187346342d477f1f1a43f81b0658b0919))
* **catalogue:** start each page at its first product ([#122](https://github.com/the-roganator/cv-worlds-worst-website/issues/122)) ([cb040f3](https://github.com/the-roganator/cv-worlds-worst-website/commit/cb040f30e6b26e9e9f33bbfe2b8ed10b16b50c70))
* **ci:** check the image pins of the repository's first commit ([#17](https://github.com/the-roganator/cv-worlds-worst-website/issues/17)) ([a552b07](https://github.com/the-roganator/cv-worlds-worst-website/commit/a552b073ff78b491965b26d7eee5b5016ff0d43c))
* **contact:** accept uppercase, plus-tagged and long-TLD emails ([#199](https://github.com/the-roganator/cv-worlds-worst-website/issues/199)) ([693eced](https://github.com/the-roganator/cv-worlds-worst-website/commit/693eced50d8606724bd2c821b9ee14a936066077))
* **contact:** look up the room element the page actually has ([#189](https://github.com/the-roganator/cv-worlds-worst-website/issues/189)) ([7dc4221](https://github.com/the-roganator/cv-worlds-worst-website/commit/7dc42215527e4c351e2fc0aa838dd347019f3ffd))
* **deps:** move @grpc/grpc-js past its vulnerable release ([#53](https://github.com/the-roganator/cv-worlds-worst-website/issues/53)) ([91cd774](https://github.com/the-roganator/cv-worlds-worst-website/commit/91cd774c952f4c144424168c93d274bd8a7f94ff))
* **deps:** move gcr.io/distroless/nodejs24-debian13 ([#155](https://github.com/the-roganator/cv-worlds-worst-website/issues/155)) ([96a4f87](https://github.com/the-roganator/cv-worlds-worst-website/commit/96a4f877302fd793048ab6790f2048f633371105))
* **deps:** move gcr.io/distroless/nodejs24-debian13 ([#85](https://github.com/the-roganator/cv-worlds-worst-website/issues/85)) ([e665c52](https://github.com/the-roganator/cv-worlds-worst-website/commit/e665c52ad1a855d970b809bdfabaa9aef183c255))
* **deps:** move ghcr.io/anchore/syft ([#175](https://github.com/the-roganator/cv-worlds-worst-website/issues/175)) ([5791962](https://github.com/the-roganator/cv-worlds-worst-website/commit/57919626107e2d7ff0f55cfd872443e9acb3d416))
* **deps:** move ghcr.io/anchore/syft ([#87](https://github.com/the-roganator/cv-worlds-worst-website/issues/87)) ([e35fa65](https://github.com/the-roganator/cv-worlds-worst-website/commit/e35fa65b60c481ed45215defe245709ef9c2208d))
* **deps:** move node to 24.23.0 ([#131](https://github.com/the-roganator/cv-worlds-worst-website/issues/131)) ([6714ba9](https://github.com/the-roganator/cv-worlds-worst-website/commit/6714ba9e1e48ff377bca21caf4716c94147b0176))
* **deps:** move protobufjs to 7.6.6 ([#55](https://github.com/the-roganator/cv-worlds-worst-website/issues/55)) ([e4dc88c](https://github.com/the-roganator/cv-worlds-worst-website/commit/e4dc88cf555653e3b73ef84189ae7a4dc69e7903))
* **deps:** move semver to 7.8.6 ([#173](https://github.com/the-roganator/cv-worlds-worst-website/issues/173)) ([aea97b2](https://github.com/the-roganator/cv-worlds-worst-website/commit/aea97b28558e9737bdcacfcf38f0e2b516f02d69))
* **deps:** move vite to 8.4.2 ([#172](https://github.com/the-roganator/cv-worlds-worst-website/issues/172)) ([f96fe28](https://github.com/the-roganator/cv-worlds-worst-website/commit/f96fe289888685b340d1e01cbb062d3340caac22))
* **devcontainer:** base the dev container on the versioned noble line ([#82](https://github.com/the-roganator/cv-worlds-worst-website/issues/82)) ([859d8a1](https://github.com/the-roganator/cv-worlds-worst-website/commit/859d8a19d598aa95ceb09985a9d793925cf0f70d))
* **headers:** send a CSP and X-Frame-Options with every response ([#21](https://github.com/the-roganator/cv-worlds-worst-website/issues/21)) ([7adcff5](https://github.com/the-roganator/cv-worlds-worst-website/commit/7adcff584baf210b34b8cef9a69c9f4bee119081))
* **product:** render pages for items never dusted ([#12](https://github.com/the-roganator/cv-worlds-worst-website/issues/12)) ([eab27aa](https://github.com/the-roganator/cv-worlds-worst-website/commit/eab27aaa4979491d07344aa68c7b7f91b727e1a3))
* **products:** redirect a department's plain address to its list ([#184](https://github.com/the-roganator/cv-worlds-worst-website/issues/184)) ([4d9d52a](https://github.com/the-roganator/cv-worlds-worst-website/commit/4d9d52aac3f8e6ab3bb9e94b525bd00dd41bba46))
* **products:** serve product page drawings from /assets/drawings/ ([#151](https://github.com/the-roganator/cv-worlds-worst-website/issues/151)) ([ef88ac6](https://github.com/the-roganator/cv-worlds-worst-website/commit/ef88ac6668bfb48de8650a46404029cba0ea4dd8))
* **product:** state the exact stock instead of "Plenty in stock" ([#28](https://github.com/the-roganator/cv-worlds-worst-website/issues/28)) ([a5e0092](https://github.com/the-roganator/cv-worlds-worst-website/commit/a5e00926541fc415000c5f06024ddcb31ba5532e))
* **search:** match product text regardless of letter case ([#125](https://github.com/the-roganator/cv-worlds-worst-website/issues/125)) ([677a809](https://github.com/the-roganator/cv-worlds-worst-website/commit/677a80975017d10e3b2c84dceb6252a1ceb8503b))
* **search:** stop decoding the search query twice ([#195](https://github.com/the-roganator/cv-worlds-worst-website/issues/195)) ([d1b06bf](https://github.com/the-roganator/cv-worlds-worst-website/commit/d1b06bf9de382dfdbedcb998212321119706134f))


### Reverts

* the canary drill of [#137](https://github.com/the-roganator/cv-worlds-worst-website/issues/137) and [#139](https://github.com/the-roganator/cv-worlds-worst-website/issues/139) ([#141](https://github.com/the-roganator/cv-worlds-worst-website/issues/141)) ([2ff30b8](https://github.com/the-roganator/cv-worlds-worst-website/commit/2ff30b8c21b81533ca5db6a9fc628c916af11e1c))
