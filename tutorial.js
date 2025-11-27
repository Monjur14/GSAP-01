// Import the GSAP animation library
import gsap from "gsap";

// Import the ScrollTrigger plugin for scroll-based animations
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Import Lenis for smooth scrolling
import Lenis from "lenis";

// Wait until the HTML DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {

  // Register the ScrollTrigger plugin with GSAP
  // This must be done before using ScrollTrigger
  gsap.registerPlugin(ScrollTrigger);

  // Initialize Lenis for smooth scrolling
  const lenis = new Lenis();

  // Whenever the Lenis scroll position updates, notify ScrollTrigger
  // So that scroll-based animations sync with smooth scroll
  lenis.on("scroll", ScrollTrigger.update);

  // GSAP ticker runs every animation frame (~60fps)
  // Here, we use it to update Lenis every frame
  gsap.ticker.add((time) => {
    // Multiply time by 1000 because Lenis expects milliseconds
    lenis.raf(time * 1000);
  });

  // Disable GSAP lag smoothing for precise animation updates
  gsap.ticker.lagSmoothing(0);

  // Define the final x and y positions for each spotlight image
  // These are the positions the images move to in the second phase
  const spotlightImgFinalPos = [
    [-140, -140],  // Image 1 final position
    [40, -130],    // Image 2 final position
    [-160, 40],    // Image 3 final position
    [20, 30],      // Image 4 final position
  ];

  // Select all elements with the class "spotlight-img"
  // These are the images we will animate
  const spotlightImages = document.querySelectorAll(".spotlight-img");

  // Create a ScrollTrigger instance for the ".spotlight" section
  ScrollTrigger.create({
    trigger: ".spotlight",                       // The element to watch scroll
    start: "top top",                            // When the top of the element hits top of viewport
    end: `+${window.innerHeight * 6}px`,        // End animation after 6x viewport height scroll
    pin: true,                                   // Pin the element while scrolling
    pinSpacing: true,                            // Keep space below the pinned section
    scrub: 1,                                    // Smoothly interpolate animation with scroll
    onUpdate: (self) => {                        // Runs every time scroll position changes

      // Get normalized progress of scroll (0 = start, 1 = end)
      const progress = self.progress;

      // Phase 1 rotation angles for each image (initial rotation)
      const initialRotations = [5, -3, 3.5, -1];

      // Phase 1 start offsets for each image (staggered start)
      const phaseOneStartOffsets = [0, 0.1, 0.2, 0.3];

      // Loop through each spotlight image
      spotlightImages.forEach((img, index) => {

        // Get this image's initial rotation and start offset
        const initialRotation = initialRotations[index];
        const phase1Start = phaseOneStartOffsets[index];

        // Calculate end progress of phase 1 animation for this image
        // Using 0.45 as maximum end point for phase 1
        const phase1End = Math.min(
          phase1Start + (0.45 - phase1Start) * 0.9,
          0.45
        );

        // Initialize variables for position and rotation
        let x = -50;      // X start position (%)
        let y;            // Y position (will be set below)
        let rotation;     // Rotation in degrees

        // --------------------
        // PHASE 1: Initial vertical movement and rotation
        // --------------------
        if (progress < phase1Start) {
          // Before this image's phase 1 starts
          y = 200;                 // Start off-screen at bottom
          rotation = initialRotation; // Keep initial rotation
        } else if (progress <= 0.45) {
          // During phase 1
          let phase1Progress;
          if (progress >= phase1End) {
            // Phase 1 complete
            phase1Progress = 1;
          } else {
            // Calculate linear progress within phase 1
            const linearProgress =
              (progress - phase1Start) / (phase1End - phase1Start);
            // Apply ease-out cubic for smooth motion
            phase1Progress = 1 - Math.pow(1 - linearProgress, 3);
          }

          // Update Y position based on progress
          y = 200 - phase1Progress * 250;  // Move from 200 → -50
          rotation = initialRotation;       // Keep rotation during phase 1
        } else {
          // After phase 1 ends but before phase 2 starts
          y = -50;
          rotation = initialRotation;
        }

        // --------------------
        // PHASE 2: Move images to final spotlight positions
        // --------------------
        const phaseTwoStartOffsets = [0.5, 0.55, 0.6, 0.65]; // staggered start for phase 2
        const phase2Start = phaseTwoStartOffsets[index];      // Start of phase 2
        const phase2End = Math.min(
            phase2Start + (0.95 - phase2Start) * 0.9, 0.95  // End of phase 2
        );

        // Get final x and y positions for this image
        const finalX = spotlightImgFinalPos[index][0];
        const finalY = spotlightImgFinalPos[index][1];

        // If scroll is within phase 2
        if (progress >= phase2Start && progress <= 0.95){
            let phase2Progress;

            if(progress >= phase2End){
                phase2Progress = 1; // Phase 2 complete
            } else {
                // Linear progress within phase 2
                const linearProgress = (progress - phase2Start) / (phase2End - phase2Start);
                // Ease-out cubic for smooth motion
                phase2Progress = 1 - Math.pow(1 - linearProgress, 3);
            }      

            // Update X, Y, rotation smoothly
            x = -50 + (finalX + 50) * phase2Progress;
            y = -50 + (finalY + 50) * phase2Progress;
            rotation = initialRotation * (1 - phase2Progress); // Rotate back to 0
        } else if(progress > 0.95){
            // After phase 2 completes
            x = finalX;
            y = finalY;
            rotation = 0; // Fully aligned
        } 

        // --------------------
        // Apply the calculated transform to this image
        // --------------------
        gsap.set(img, {
          transform: `translate(${x}%, ${y}%) rotate(${rotation}deg)`,
        });

      }); // End forEach image

    }, // End onUpdate
  }); // End ScrollTrigger.create
}); // End DOMContentLoaded
