AFRAME.registerComponent('tree', {
  init: function () {
    // Brown trunk
    const trunk = document.createElement('a-cylinder');
    trunk.setAttribute('position', '0 1 0');
    trunk.setAttribute('radius', '0.25');
    trunk.setAttribute('height', '2');
    trunk.setAttribute('color', '#8D5524');
    trunk.setAttribute('segments-radial', '8');

    // Green leaves
    const leaves = document.createElement('a-sphere');
    leaves.setAttribute('position', '0 2.7 0');
    leaves.setAttribute('radius', '1.2');
    leaves.setAttribute('color', '#2E7D32');
    leaves.setAttribute('segments-width', '10');
    leaves.setAttribute('segments-height', '8');

    this.el.appendChild(trunk);
    this.el.appendChild(leaves);
  }
});
AFRAME.registerComponent('chair', {
  init: function () {
    // Each line: position, width, height, depth
    const parts = [
      ['0 0.5 0', 0.6, 0.1, 0.6],    // seat
      ['0 0.9 0.25', 0.6, 0.7, 0.1], // back
      ['0 0.22 0', 0.15, 0.45, 0.15] // leg
    ];

    parts.forEach(([position, width, height, depth]) => {
      const box = document.createElement('a-box');
      box.setAttribute('position', position);
      box.setAttribute('width', width);
      box.setAttribute('height', height);
      box.setAttribute('depth', depth);
      box.setAttribute('color', '#1565C0');
      this.el.appendChild(box);
    });
  }
});
AFRAME.registerComponent('info', {
  schema: { text: { type: 'string' } },
  init: function () {
    // The yellow sign you click
    const sign = document.createElement('a-box');
    sign.setAttribute('class', 'clickable');
    sign.setAttribute('width', 0.6);
    sign.setAttribute('height', 0.6);
    sign.setAttribute('depth', 0.1);
    sign.setAttribute('color', '#FFC107');

    // The label, hidden at first
    const label = document.createElement('a-text');
    label.setAttribute('value', this.data.text);
    label.setAttribute('align', 'center');
    label.setAttribute('color', '#000000');
    label.setAttribute('width', 6);
    label.setAttribute('position', '0 0.8 0');
    label.setAttribute('visible', false);

    // Click to show or hide
    sign.addEventListener('click', () => {
      label.object3D.visible = !label.object3D.visible;
    });
    // Grow when the mouse is over it
    sign.addEventListener('mouseenter', () => sign.object3D.scale.set(1.2, 1.2, 1.2));
    sign.addEventListener('mouseleave', () => sign.object3D.scale.set(1, 1, 1));

    this.el.appendChild(sign);
    this.el.appendChild(label);
  }
});
AFRAME.registerComponent('flower', {
  schema: { petals: { type: 'color', default: '#E91E63' } },
  init: function () {
    this.el.innerHTML =
      '<a-cylinder position="0 0.25 0" radius="0.03" height="0.5" color="#2E7D32" segments-radial="6"></a-cylinder>' +
      '<a-sphere position="0 0.55 0" radius="0.15" color="' + this.data.petals + '" segments-width="8" segments-height="6"></a-sphere>';
  }
});
function goTo(x, z) {
  const camera = document.querySelector('a-scene').camera.el;
  camera.object3D.position.set(x, 1.6, z);

  // Turn the view to face forward again
  const look = camera.components['look-controls'];
  look.yawObject.rotation.y = 0;
  look.pitchObject.rotation.x = 0;
}
AFRAME.registerComponent('surface', {
  schema: { base: { type: 'color' }, repeat: { default: 10 } },
  init: function () {
    // Draw a small speckled square
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const pen = canvas.getContext('2d');
    pen.fillStyle = this.data.base;
    pen.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 500; i++) {
  pen.fillStyle = i % 2 ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.15)';
pen.fillRect(Math.random() * 64, Math.random() * 64, 2, 2);
    }

    // Turn it into a repeating texture
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(this.data.repeat, this.data.repeat);
    texture.colorSpace = THREE.SRGBColorSpace;

    // Put it on the object once it is ready
    const apply = () => {
      const material = this.el.getObject3D('mesh').material;
      material.color.set('#ffffff');
      material.map = texture;
      material.needsUpdate = true;
    };
    if (this.el.hasLoaded) apply();
    else this.el.addEventListener('loaded', apply, { once: true });
  }
});
AFRAME.registerComponent('textured', {
  init: function () {
    const scene = this.el.sceneEl;
    const apply = () => {
      this.el.querySelectorAll('a-box, a-plane').forEach((part) => {
        part.setAttribute('surface', { base: part.getAttribute('color'), repeat: 3 });
      });
    };
    if (scene.hasLoaded) apply();
    else scene.addEventListener('loaded', (e) => { if (e.target === scene) apply(); });
  }
});