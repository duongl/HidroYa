// Chỉ tải thư viện và trọng số khi người học bấm chấm điểm.
let model;
self.onmessage = async ({ data: { samples, language } }) => {
  try {
    const { env, pipeline } =
      await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js");
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    model ??= await pipeline(
      "automatic-speech-recognition",
      "Xenova/whisper-tiny",
      {
        device: "wasm",
        dtype: "q8",
        progress_callback: (event) => {
          if (event.status === "progress" && event.total > 1000000)
            self.postMessage({ progress: Math.round(event.progress) });
        },
      },
    );
    self.postMessage({ ready: true });
    const result = await model(samples, {
      language,
      task: "transcribe",
      max_new_tokens: 96,
    });
    self.postMessage({ text: result.text.trim() });
  } catch {
    self.postMessage({ error: true });
  }
};
