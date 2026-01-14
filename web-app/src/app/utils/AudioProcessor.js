export class AudioProcessor {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.microphoneStream = null;
        this.dataArray = null;
    }

    async initialize() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });

            const source = this.audioContext.createMediaStreamSource(this.microphoneStream);
            this.analyser = this.audioContext.createAnalyser();

            // Configure analyser
            this.analyser.fftSize = 2048; // High resolution
            this.analyser.smoothingTimeConstant = 0.85; // Smooth transitions

            source.connect(this.analyser);

            const bufferLength = this.analyser.frequencyBinCount;
            this.dataArray = new Uint8Array(bufferLength);

            // Resume context if suspended (browser autoplay policy)
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            return true;
        } catch (error) {
            throw error;
        }
    }

    getFrequencyData() {
        if (!this.analyser) return new Uint8Array(0);
        this.analyser.getByteFrequencyData(this.dataArray);
        return this.dataArray;
    }
}
