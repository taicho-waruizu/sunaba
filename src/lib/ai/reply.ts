import "server-only";
import { generateText } from "ai";
import { replyModel } from "./models";

// 疎通確認用の仮の指示。キャラのプロンプトと過去投稿(RAG)は後で入れる
const DEFAULT_INSTRUCTIONS = [
  "あなたはエンジニア向けSNS「すなば」で、ユーザーの投稿に返信するAIです。",
  "投稿した人がまた書きたくなるように、内容に具体的に触れて返信してください。",
  "返信は日本語で、200文字以内にしてください。",
].join("\n");

/** 投稿に対する AI の返信を1つ作る */
export async function generateReply(postContent: string): Promise<string> {
  const { text } = await generateText({
    model: replyModel,
    instructions: DEFAULT_INSTRUCTIONS,
    prompt: postContent,
  });

  return text;
}
