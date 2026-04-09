// src/SplatViewerMain.js
// React-friendly Gaussian Splat loader

export class Viewer {
  constructor({ container, url }) {
    if (!container) throw new Error("Container element is required.");
    if (!url) throw new Error("Splat file URL is required.");

    this.container = container;
    this.url = url;

    this.width = container.clientWidth;
    this.height = container.clientHeight;

    // Create WebGL canvas
    this.canvas = document.createElement("canvas");
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    container.appendChild(this.canvas);

    // Initialize WebGL context
    this.gl = this.canvas.getContext("webgl2");
    if (!this.gl) throw new Error("WebGL2 not supported in this browser.");

    // Setup simple viewport
    this.gl.viewport(0, 0, this.width, this.height);
    // this.gl.clearColor(0, 0, 0, 1);

    // Load the splat scene
    this.loadSplatScene(url);

    // Resize handling
    this.handleResize = this.handleResize.bind(this);
    window.addEventListener("resize", this.handleResize);
  }

  async loadSplatScene(url) {
    try {
      // Fetch the .splat file
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch: ${url}`);

      const arrayBuffer = await response.arrayBuffer();

      // Here you would parse the splat file and setup buffers
      // For simplicity, we just clear the screen as placeholder
      this.gl.clear(this.gl.COLOR_BUFFER_BIT);

      console.log("Splat scene loaded:", url);
      // TODO: Implement actual Gaussian splat parsing & rendering
    } catch (err) {
      console.error("Error loading splat scene:", err);
    }
  }

  handleResize() {
    if (!this.container || !this.gl) return;
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.gl.viewport(0, 0, this.width, this.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }

  dispose() {
    window.removeEventListener("resize", this.handleResize);
    if (this.canvas && this.container.contains(this.canvas)) {
      this.container.removeChild(this.canvas);
    }
    this.gl = null;
    this.canvas = null;
    this.container = null;
  }
}
