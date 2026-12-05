const express = require('express');
const multer = require('multer');
const cors = require('cors');
const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());

// Free Seed-VC / OpenVoice Hugging Face Space Bridge
app.post('/api/clone-voice', upload.fields([{ name: 'source' }, { name: 'target' }]), async (req, res) => {
  try {
    const sourceAudio = req.files['source'][0]; // Aapki live boli hui awaaz
    const targetAudio = req.files['target'][0]; // Saved Sweet Girl sample

    // Dynamic import for @gradio/client (npm install @gradio/client)
    const { Client } = await import('@gradio/client');
    const client = await Client.connect("Plachta/Seed-VC"); // Free public ZeroGPU space

    const result = await client.predict("/predict", {
      source_audio_path: new Blob([sourceAudio.buffer], { type: 'audio/wav' }),
      target_audio_path: new Blob([targetAudio.buffer], { type: 'audio/wav' }),
      diffusion_steps: 15, // Fast processing with full emotion
      length_adjust: 1.0,
      inference_cfg_rate: 0.7,
      f0_condition: true, // Pitch aur chillane ki energy preserve rakhta hai
      auto_f0_adjust: true
    });

    // Cloned audio URL wapas frontend ko bhejein
    res.json({ success: true, audioUrl: result.data[0].url });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Dubbed.in Backend Running'));
