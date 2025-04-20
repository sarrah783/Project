
class AudioProcessor extends AudioWorkletProcessor {
    constructor() {
      super();
      this.bufferSize = 2048; 
      this.accumulatedSamples = new Float32Array(this.bufferSize);
      this.sampleCount = 0;
    }
  
    process(inputs, outputs, parameters) {
      const input = inputs[0][0];
      if (!input) return true;
  
      for (let i = 0; i < input.length && this.sampleCount < this.bufferSize; i++) {
        this.accumulatedSamples[this.sampleCount++] = input[i];
      }
  

      if (this.sampleCount >= this.bufferSize) {
        const pcm16 = new Int16Array(this.bufferSize);
        let sum = 0;
        
   
        for (let i = 0; i < this.bufferSize; i++) {

          pcm16[i] = this.accumulatedSamples[i] * 0x7FFF;
          sum += Math.abs(pcm16[i]);
        }
  
        const buffer = new ArrayBuffer(this.bufferSize * 2);
        const view = new DataView(buffer);
        pcm16.forEach((value, index) => {
          view.setInt16(index * 2, value, true);
        });
 
        const level = (sum / (this.bufferSize * 0x7FFF)) * 100;
  
        this.port.postMessage({
          pcmData: buffer,
          level: Math.min(level * 5, 100)
        }, [buffer]);
  
        this.sampleCount = 0;
      }
  
      return true;
    }
  }
  
  registerProcessor('audio-processor', AudioProcessor); 