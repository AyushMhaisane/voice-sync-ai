// public/audio-processor.js
class AudioProcessor extends AudioWorkletProcessor {
  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (input.length > 0) {
      const inputChannel = input[0];
      // Send the raw float32 data back to the main thread
      this.port.postMessage(inputChannel);
    }
    return true; // Keep processor alive
  }
}

registerProcessor("audio-processor", AudioProcessor);