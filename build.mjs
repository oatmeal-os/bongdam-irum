// 정적 사이트(site/)를 Cloudflare가 배포하는 out/ 폴더로 복사한다.
import { cpSync, rmSync } from "node:fs";

rmSync("out", { recursive: true, force: true });
cpSync("site", "out", { recursive: true });
