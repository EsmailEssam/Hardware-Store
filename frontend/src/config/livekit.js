export const livekitConfig = {
  // Audio streaming configuration
  audio: {
    // Chunk size in bytes (default is usually around 15KB)
    // You can adjust this value based on your needs
    // Smaller values = lower latency but more overhead
    // Larger values = higher latency but less overhead
    chunkSize: 1024, // 1KB
  },
  // Other LiveKit configuration options can be added here
}; 