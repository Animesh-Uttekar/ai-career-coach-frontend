import { HumeClient, Hume } from "hume";
import { EVIWebAudioPlayer } from "hume";

export interface HumeConfig {
  apiKey: string;
  configId?: string;
}

export interface ProsodyScores {
  [emotion: string]: number;
}

export interface HumeResponse {
  type: string;
  request_id?: string;
  processing_time_ms?: number;
  confidence?: number;
  prosody?: ProsodyScores;
  audio_output?: string;
  text?: string;
}

export class HumeVoiceClient {
  private client: HumeClient;
  private apiKey: string;
  private configId?: string;
  private socket: Hume.empathicVoice.chat.ChatSocket | null = null;
  private player: EVIWebAudioPlayer;
  private isConnected = false;
  private mediaRecorder: MediaRecorder | null = null;
  private audioStream: MediaStream | null = null;
  private chatId: string | null = null;

  private onConnected?: (chatId?: string) => void;
  private onDisconnected?: () => void;
  private onMessage?: (message: any) => void;
  private onProsodyReceived?: (
    scores: ProsodyScores,
    rawResponse: HumeResponse
  ) => void;
  private onAudioOutput?: (audio: string) => void;
  private onUserMessage?: (text: string) => void;
  private onAssistantMessage?: (text: string) => void;
  private onError?: (error: Error) => void;

  constructor(config: HumeConfig) {
    this.apiKey = config.apiKey;
    this.configId = config.configId;

    this.client = new HumeClient({
      apiKey: this.apiKey,
    });

    this.player = new EVIWebAudioPlayer();
  }

  async connect(): Promise<void> {
    try {
      if (!this.apiKey) {
        throw new Error("VITE_HUME_API_KEY is required but not set");
      }

      try {
        await this.player.init();
        console.log("Audio player initialized successfully");
      } catch (error) {
        console.error("Audio player initialization failed:", error);
      }

      const connectConfig: any = {};

      if (this.configId) {
        connectConfig.configId = this.configId;
      } else {
        console.warn("No Config ID provided, using default configuration");
      }

      console.log("Attempting WebSocket connection...");
      this.socket = await this.client.empathicVoice.chat.connect(connectConfig);
      console.log("WebSocket connection established");

      this.socket.on("open", () => {
        this.isConnected = true;
        console.log("Connected to Hume EVI API");
        console.log("Socket state:", (this.socket as any)?.readyState);

        const chatId =
          (this.socket as any)?.chatId || (this.socket as any)?.sessionId;
        if (chatId) {
          this.chatId = chatId;
          console.log("Chat ID:", chatId);
        }

        console.log("Connection ready for audio input");
        this.onConnected?.(chatId);
      });

      this.socket.on("message", (message) => {
        this.handleIncomingMessage(message);
      });

      this.socket.on("error", (error) => {
        console.error("EVI WebSocket error:", error);
        this.onError?.(new Error(`WebSocket error: ${error}`));
      });

      this.socket.on("close", (event) => {
        this.isConnected = false;
        console.log("Disconnected from Hume EVI API", event);
        console.log("Close code:", event?.code, "Close reason:", event?.reason);

        if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
          console.log("topping recording due to disconnection");
          this.mediaRecorder.stop();
        }

        this.onDisconnected?.();
      });
    } catch (error) {
      console.error("Failed to connect to Hume EVI API:", error);
      throw new Error(`Connection failed: ${error}`);
    }
  }

  private async handleIncomingMessage(message: any): Promise<void> {
    if (
      message.type === "user_message" ||
      message.type === "assistant_message"
    ) {
      console.log(
        "EVI message:",
        message.type,
        message.message?.content?.substring(0, 50)
      );
    }

    try {
      switch (message.type) {
        case "audio_output":
          try {
            await this.player.enqueue(message);
            this.onAudioOutput?.(message.data);
          } catch (error) {
            console.error("Failed to enqueue audio:", error);
          }
          break;

        case "user_message":
          if (message.message?.content) {
            console.log("User:", message.message.content);
            this.onUserMessage?.(message.message.content);
          }
          break;

        case "assistant_message":
          if (message.message?.content) {
            console.log("Assistant:", message.message.content);
            this.onAssistantMessage?.(message.message.content);
          } else {
            console.warn("Assistant message received but no content:", message);
          }
          break;

        case "user_interruption":
          this.player.stop();
          break;

        case "session_settings":
          break;

        case "chat_metadata":
          if (message.chat_id) {
            this.chatId = message.chat_id;
          }
          break;

        case "assistant_prosody":
        case "user_prosody":
        case "prosody_inference":
          const prosodyScores =
            message.models?.prosody?.scores ||
            message.prosody?.scores ||
            message.prosody;

          if (prosodyScores) {
            const humeResponse: HumeResponse = {
              type: message.type,
              request_id: message.id || message.request_id,
              processing_time_ms: message.processing_time_ms,
              confidence: message.confidence,
              prosody: prosodyScores,
            };

            this.onProsodyReceived?.(prosodyScores, humeResponse);
          }
          break;

        default:
          break;
      }

      this.onMessage?.(message);
    } catch (error) {
      console.error("Error handling EVI message:", error);
      this.onError?.(new Error(`Message handling failed: ${error}`));
    }
  }

  async sendAudio(audioBlob: Blob): Promise<void> {
    if (!this.isConnected || !this.socket) {
      console.error("Cannot send audio: Not connected to Hume EVI API");
      throw new Error("Not connected to Hume EVI API");
    }

    const socketState = (this.socket as any)?.readyState;
    if (socketState !== 1) {
      console.error("Socket is not in OPEN state:", socketState);
      throw new Error("Socket is not open");
    }

    try {
      const base64Audio = await this.blobToBase64(audioBlob);
      const audioData = base64Audio.split(",")[1];

      this.socket.sendAudioInput({
        data: audioData,
      });
    } catch (error) {
      console.error("Failed to send audio to EVI:", error);
      throw error;
    }
  }

  async sendTextMessage(text: string): Promise<void> {
    if (!this.isConnected || !this.socket) {
      throw new Error("Not connected to Hume EVI API");
    }

    const socketState = (this.socket as any)?.readyState;
    if (socketState !== 1) {
      throw new Error(`Socket is not in OPEN state: ${socketState}`);
    }

    try {
      this.socket.sendUserInput(text);
      console.log("Text sent:", text, "- Waiting for response...");

      setTimeout(() => {
        console.log(
          "10s since text sent - if no response appeared, there may be an issue"
        );
      }, 10000);
    } catch (error) {
      console.error("Failed to send text:", error);
      throw error;
    }
  }

  async sendContext(
    contextText: string,
    type: "Temporary" | "Persistent" = "Persistent"
  ): Promise<void> {
    if (!this.isConnected || !this.socket) {
      throw new Error("Not connected to Hume EVI API");
    }

    try {
      const contextSettings = {
        context: {
          text: contextText,
          type: type.toLowerCase() as "temporary" | "persistent",
        },
      };

      this.socket.sendSessionSettings(contextSettings);
    } catch (error) {
      throw error;
    }
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async startRecording(): Promise<void> {
    try {
      await this.resumeAudioContext();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("MediaDevices API not supported in this browser");
      }

      let constraints = {
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      };

      try {
        this.audioStream = await navigator.mediaDevices.getUserMedia(
          constraints
        );
      } catch (err) {
        console.warn(
          "Failed with specific constraints, trying basic audio:",
          err
        );

        this.audioStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
      }

      console.log("Microphone access granted, stream:", this.audioStream);
      console.log("Audio tracks:", this.audioStream.getAudioTracks());

      const audioTrack = this.audioStream.getAudioTracks()[0];
      if (audioTrack) {
        console.log("Microphone track:", {
          enabled: audioTrack.enabled,
          muted: audioTrack.muted,
          readyState: audioTrack.readyState,
          label: audioTrack.label,
          settings: audioTrack.getSettings(),
        });
      } else {
        console.error("No audio track found in stream");
      }

      const supportedTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];

      let mimeType = "audio/webm;codecs=opus";
      for (const type of supportedTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          mimeType = type;
          break;
        }
      }

      console.log("Using MIME type:", mimeType);

      this.mediaRecorder = new MediaRecorder(this.audioStream, {
        mimeType,
      });

      this.mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          if (this.isConnected && this.socket) {
            try {
              await this.sendAudio(event.data);
            } catch (error) {
              console.error("Failed to stream audio chunk:", error);

              if (
                error instanceof Error &&
                error.message.includes("Socket is not open")
              ) {
                console.log("Stopping recording due to socket error");
                this.stopRecording();
              }
            }
          } else {
            this.stopRecording();
            return;
          }
        }
      };

      this.mediaRecorder.onstop = () => {
        console.log("Recording stopped");
      };

      this.mediaRecorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);
      };

      this.mediaRecorder.start(100);
      console.log("Real-time recording started");
      console.log("MediaRecorder info:", {
        state: this.mediaRecorder.state,
        mimeType: this.mediaRecorder.mimeType,
        streamActive: this.audioStream.active,
        streamTracks: this.audioStream.getAudioTracks().length,
      });
    } catch (error: any) {
      console.error("Failed to start recording:", error);

      if (error?.name === "NotAllowedError") {
        throw new Error(
          "Microphone access denied. Please allow microphone access and try again."
        );
      } else if (error?.name === "NotFoundError") {
        throw new Error(
          "No microphone found. Please check your audio devices."
        );
      } else if (error?.name === "NotReadableError") {
        throw new Error("Microphone is being used by another application.");
      } else {
        throw new Error(
          `Failed to start recording: ${error?.message || error}`
        );
      }
    }
  }

  async stopRecording(): Promise<void> {
    if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
      this.mediaRecorder.stop();
      console.log("Recording stopped");
    }

    if (this.audioStream) {
      this.audioStream.getTracks().forEach((track) => track.stop());
      this.audioStream = null;
    }
  }

  disconnect(): void {
    this.isConnected = false;

    if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
      this.mediaRecorder.stop();
    }

    if (this.audioStream) {
      this.audioStream.getTracks().forEach((track) => track.stop());
      this.audioStream = null;
    }

    this.player.stop();

    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }

    this.onDisconnected?.();
  }

  onConnect(handler: (chatId?: string) => void): void {
    this.onConnected = handler;
  }

  onDisconnect(handler: () => void): void {
    this.onDisconnected = handler;
  }

  onMessageReceived(handler: (message: any) => void): void {
    this.onMessage = handler;
  }

  onProsodyScores(
    handler: (scores: ProsodyScores, rawResponse: HumeResponse) => void
  ): void {
    this.onProsodyReceived = handler;
  }

  onAudioReceived(handler: (audio: string) => void): void {
    this.onAudioOutput = handler;
  }

  onUserSpeech(handler: (text: string) => void): void {
    this.onUserMessage = handler;
  }

  onAssistantSpeech(handler: (text: string) => void): void {
    this.onAssistantMessage = handler;
  }

  onErrorOccurred(handler: (error: Error) => void): void {
    this.onError = handler;
  }

  get connected(): boolean {
    return this.isConnected;
  }

  get audioPlayer(): EVIWebAudioPlayer {
    return this.player;
  }

  get conversationId(): string | null {
    return this.chatId;
  }

  async resumeAudioContext(): Promise<void> {
    try {
      const audioContext = (this.player as any).audioContext;
      if (audioContext && audioContext.state === "suspended") {
        await audioContext.resume();
        console.log("Audio context resumed");
      } else {
        console.log(
          "Audio context state:",
          audioContext?.state || "unknown"
        );
      }
    } catch (error) {
      console.error("Failed to resume audio context:", error);
    }
  }
}
