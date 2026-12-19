# Syft's one pin: build.yml's sbom job runs this image by version and digest to make the SBOMs its signing job attests,
# read from here, from the workflow's own commit. No workflow writes the version again (test/syft-pin.test.ts). Nothing builds
# this file. Software Factory's daily scan lists its pin and the factory moves it, here rather than under .github/,
# where no pull request of the factory's writes, so the move of this file is the whole change, and its merge builds and
# signs with the new Syft (build.yml's paths).
FROM ghcr.io/anchore/syft:v1.58.0@sha256:1be4f32a53fdf0e20751603b88a26853044648089a017cc5cad7f5778a9fda03
