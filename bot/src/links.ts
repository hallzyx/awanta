import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

// Maps a vault owner (base58 pubkey) to the Telegram chats that want alerts.
// Kept as a tiny JSON file: the chain is the source of truth, this is only
// the "who do I notify" index.
export class LinkStore {
  private file: string;
  private data: Record<string, number[]> = {};

  constructor(dir: string) {
    mkdirSync(dir, { recursive: true });
    this.file = join(dir, "links.json");
    if (existsSync(this.file)) {
      this.data = JSON.parse(readFileSync(this.file, "utf8"));
    }
  }

  add(owner: string, chatId: number) {
    const set = new Set(this.data[owner] ?? []);
    set.add(chatId);
    this.data[owner] = [...set];
    writeFileSync(this.file, JSON.stringify(this.data));
  }

  chatsFor(owner: string): number[] {
    return this.data[owner] ?? [];
  }
}
