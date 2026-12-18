# Syft's one pin: build.yml's signing job runs this image by version and digest to make each image's SBOMs, read from
# here, from the workflow's own commit. No workflow writes the version again (test/syft-pin.test.ts). Nothing builds
# this file. Dependabot reads it (.github/dependabot.yml), here rather than under .github/, where its docker updates may
# not write, so its bump of this file is the whole change, and its merge builds and signs with the new Syft (build.yml's
# paths).
FROM ghcr.io/anchore/syft:v1.58.0@sha256:1be4f32a53fdf0e20751603b88a26853044648089a017cc5cad7f5778a9fda03
