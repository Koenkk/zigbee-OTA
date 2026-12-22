import {readFileSync} from "node:fs";
import {expect, it} from "vitest";
import {BASE_INDEX_MANIFEST_FILENAME, computeSHA512, getRepoFirmwareFileUrl, PREV_INDEX_MANIFEST_FILENAME, readManifest} from "../src/common.js";

it("keeps a single current ZG-303Z-z image ahead of its archived version", () => {
    const versions = [];
    for (const [manifest, directory] of [
        [BASE_INDEX_MANIFEST_FILENAME, "images"],
        [PREV_INDEX_MANIFEST_FILENAME, "images1"],
    ] as const) {
        const matches = readManifest(manifest).filter(
            (image) => image.manufacturerCode === 4417 && image.imageType === 556 && image.modelId === "ZG-303Z-z",
        );
        expect(matches).toHaveLength(1);
        const [image] = matches;
        expect(image.manufacturerName).toContain("Sonoff");
        expect(image.url).toBe(getRepoFirmwareFileUrl("pvvx", image.fileName, directory));
        const bytes = readFileSync(`${directory}/pvvx/${image.fileName}`);
        expect(computeSHA512(bytes)).toBe(image.sha512);
        versions.push(image.fileVersion);
    }
    expect(versions[0]).toBeGreaterThan(versions[1]);
});
