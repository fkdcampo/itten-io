import { Router, type IRouter } from "express";
import { Storage } from "@google-cloud/storage";

// Replit's managed sidecar provides storage credentials; no user key is needed.
const storage = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: "http://127.0.0.1:1106/token",
    type: "external_account",
    credential_source: {
      url: "http://127.0.0.1:1106/credential",
      format: { type: "json", subject_token_field_name: "access_token" },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

const router: IRouter = Router();

// Only this public website asset is exposed, never arbitrary storage paths.
router.get("/webinar/hero-video", async (req, res): Promise<void> => {
  try {
    const root = process.env.PUBLIC_OBJECT_SEARCH_PATHS?.split(",")[0]?.trim().replace(/^\/+/, "");
    if (!root || !root.includes("/")) throw new Error("Public asset storage is not configured");
    const slash = root.indexOf("/");
    const file = storage.bucket(root.slice(0, slash)).file(`${root.slice(slash + 1)}/itten/hero-background.mp4`);
    const [metadata] = await file.getMetadata();
    const size = Number(metadata.size);
    let start = 0;
    let end = size - 1;
    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) {
        res.setHeader("Content-Range", `bytes */${size}`);
        res.sendStatus(416);
        return;
      }
      if (match[1]) {
        start = Number(match[1]);
        end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
      } else {
        start = Math.max(size - Number(match[2]), 0);
      }
      if (start > end || start >= size) {
        res.setHeader("Content-Range", `bytes */${size}`);
        res.sendStatus(416);
        return;
      }
      res.status(206).setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
    }
    res.set({
      "Content-Type": "video/mp4",
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = file.createReadStream({ start, end });
    res.on("close", () => stream.destroy());
    stream.on("error", () => {
      req.log.error("Failed to stream hero video");
      if (!res.headersSent) res.status(502).end();
      else res.destroy();
    });
    stream.pipe(res);
  } catch {
    req.log.error("Hero video is unavailable");
    res.status(502).end();
  }
});

export default router;
