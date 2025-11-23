import { GoogleGenAI, Type } from "@google/genai";
import { Goal, Log, GoalUnit } from "../types";
import { formatDuration, formatDateCN } from "../utils/time";

const MODEL_ID = "gemini-2.5-flash";

interface AIResponse {
    type: 'CHAT' | 'LOG_INTENT';
    text: string;
    logData?: {
        goalId: string;
        value: number;
        dateOffset: number; // 0 for today, -1 for yesterday
        note: string;
    };
}

export const analyzeUserQuery = async (
    userText: string,
    goals: Goal[],
    recentLogs: Log[]
): Promise<AIResponse> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        return { type: 'CHAT', text: "请先配置 API Key。" };
    }

    const ai = new GoogleGenAI({ apiKey });

    // Prepare context
    const goalContext = goals.map(g => 
        `ID: ${g.id}, Name: ${g.title}, Unit: ${g.unit}, Target: ${g.targetValue}`
    ).join('\n');

    const logContext = recentLogs.slice(0, 20).map(l => {
        const goal = goals.find(g => g.id === l.goalId);
        return `${formatDateCN(l.timestamp)}: ${goal?.title || 'Unknown'} - ${l.value} ${goal?.unit === GoalUnit.TIME ? 'mins' : 'times'}`;
    }).join('\n');

    const systemInstruction = `
    Role: You are "MyLife AI", a personal life operating system assistant.
    Language: Strictly Simplified Chinese (简体中文).
    Personality: Data-driven, Efficient, Professional. No emojis.
    
    Context:
    Current Time: ${new Date().toLocaleString('zh-CN')}
    User Goals:
    ${goalContext}
    
    Recent Logs:
    ${logContext}

    Task:
    Analyze the user input. 
    1. If the user wants to log an activity, extract the data and return a JSON object with type 'LOG_INTENT'.
       - Match the activity to the closest Goal ID.
       - Parse duration/counts (e.g., "1 hour" -> 60).
       - Parse date (e.g., "yesterday" -> -1). Default is 0 (today).
    2. If the user asks for feedback or chats, return a JSON object with type 'CHAT' and a helpful response in 'text'.
    `;

    const schema = {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['CHAT', 'LOG_INTENT'] },
            text: { type: Type.STRING, description: "Response text to show the user." },
            logData: {
                type: Type.OBJECT,
                nullable: true,
                properties: {
                    goalId: { type: Type.STRING, description: "The ID of the matched goal" },
                    value: { type: Type.NUMBER, description: "Value in minutes or count" },
                    dateOffset: { type: Type.NUMBER, description: "Days offset from today (0 = today, -1 = yesterday)" },
                    note: { type: Type.STRING, description: "Optional note" }
                }
            }
        },
        required: ['type', 'text']
    };

    try {
        const response = await ai.models.generateContent({
            model: MODEL_ID,
            contents: userText,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: schema
            }
        });

        const result = JSON.parse(response.text || "{}");
        return result as AIResponse;

    } catch (error) {
        console.error("Gemini API Error:", error);
        return { type: 'CHAT', text: "抱歉，AI 服务暂时无法连接。" };
    }
};