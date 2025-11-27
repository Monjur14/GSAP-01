// 1. Imports: Setting up the necessary libraries
// ===============================================

// Import the core GSAP library. This is required for all GSAP animations.
import gsap from "gsap";
// Import the ScrollTrigger plugin. This allows GSAP animations to be controlled by scroll position.
import { ScrollTrigger } from "gsap/ScrollTrigger";
// Import the Lenis library. Lenis is a modern solution for smooth scrolling.
import Lenis from "lenis";

// 2. Main Execution Block: Ensuring the DOM is fully loaded
// ==========================================================

// This ensures the code inside the block only runs after the entire HTML document
// has been fully loaded and parsed. This prevents errors from trying to select
// elements that don't exist yet.
document.addEventListener("DOMContentLoaded", () => {
  
  // 3. GSAP & ScrollTrigger Setup
  // ==============================

  // Tell GSAP to recognize and use the ScrollTrigger plugin. This must be done
  // before using any ScrollTrigger features.
  gsap.registerPlugin(ScrollTrigger);

  // 4. Lenis (Smooth Scroll) Setup
  // ==============================

  // Create a new instance of Lenis. This automatically overrides the browser's
  // default scroll behavior with a smoother, custom one.
  const lenis = new Lenis();
  
  // Connect Lenis scroll events to ScrollTrigger. Every time Lenis scrolls, it
  // calls `ScrollTrigger.update`, which keeps GSAP animations in sync with the
  // smooth scroll position.
  lenis.on("scroll", () => {
    ScrollTrigger.update
    // console.log("Lenis is scrolling");
  });
  
  // Integrate Lenis into GSAP's rendering loop (ticker).
  // `gsap.ticker.add` registers a function to be called on every frame (like a heartbeat).
  gsap.ticker.add((time) => {
    // `lenis.raf` is the Lenis function that performs the smooth scroll animation.
    // It needs the time elapsed since the page loaded, which GSAP's ticker provides (in seconds).
    // We multiply by 1000 to convert seconds to milliseconds, which Lenis expects.
    lenis.raf(time * 1000);
    // console.log("GSAP Ticker running", time * 1000);
  });
  
  // Prevent GSAP's internal lag smoothing from interfering with the precise,
  // real-time updates coming from Lenis. This ensures the smoothest synchronization.
  gsap.ticker.lagSmoothing(0);

  // 5. Data and DOM Selection
  // ==========================

  // Define the final resting X and Y positions (as percentages) for the four
  // spotlight images, relative to their initial position.
  const spotlightImgFinalPos = [
    [-140, -140], // Final [X, Y] for image 1
    [40, -130],   // Final [X, Y] for image 2
    [-160, 40],   // Final [X, Y] for image 3
    [20, 30],     // Final [X, Y] for image 4
  ];

  // Select all HTML elements with the class 'spotlight-img' and store them in a NodeList.
  const spotlightImages = document.querySelectorAll(".spotlight-img");

  // 6. ScrollTrigger Creation and Animation Logic
  // =============================================

  // Create the main ScrollTrigger instance that will control the animation.
  ScrollTrigger.create({
    // The element that triggers the scroll-based animation.
    trigger: ".spotlight",
    // When the top of the trigger element hits the top of the viewport, the animation starts (progress = 0).
    start: "top top",
    // Defines the total scroll distance for the animation. It's set to 6 times the viewport height.
    end: `+${window.innerHeight * 6}px`,
    // Locks the trigger element (.spotlight) in place while the animation plays out.
    pin: true,
    // Ensures space is left below the pinned element so subsequent content scrolls correctly.
    pinSpacing: true,
    // Links the animation directly to the scrollbar. A value of 1 means the animation
    // progress is exactly equal to the scroll progress.
    scrub: 1,
    
    // This function runs every time the scroll position changes within the trigger's start/end points.
    onUpdate: (self) => {
        // console.log("ScrollTrigger onUpdate", self);
      // `self.progress` is a value from 0 (start) to 1 (end) representing the scroll completion.
      const progress = self.progress;

      // Define initial rotation values for the images (for a staggered, hand-placed look).
      const initialRotations = [5, -3, -3.5, 1];
      // Define the staggered starting point (progress value) for the first phase of the animation.
      const phaseOneStartOffsets = [0, 0.1, 0.2, 0.3];

      // Loop through each of the four spotlight images to calculate its unique position/rotation.
      spotlightImages.forEach((img, index) => {
        // Get the initial rotation for the current image.
        const initialRotation = initialRotations[index];
        // Get the staggered start progress for the current image's phase 1.
        const phase1Start = phaseOneStartOffsets[index];
        
        // Define the end progress for the first phase. It's calculated to be a staggered end
        // that finishes before or at the global phase 1 end (0.45).
        const phase1End = Math.min(
          phase1Start + (0.45 - phase1Start) * 0.9, // Staggered end calculation
          0.45 // Global max end progress for phase 1
        );

        // console.log(`Image ${index} - Phase 1 Start: ${phase1Start}, Phase 1 End: ${phase1End}`);

        // Set default values for X, Y, and rotation. X is fixed at -50% for phase 1.
        let x = -50;
        let y, rotation;

        // --- PHASE 1: Initial state & moving to center ---
        
        // If scroll is before the image's staggered start, keep it off-screen/low.
        if (progress < phase1Start) {
          y = 200; // Start Y position (off-screen, down)
          rotation = initialRotation; // Keep initial rotation
        } 
        // If scroll is within the main range for Phase 1 (0 to 0.45 global).
        else if (progress <= 0.45) {
          let phase1Progress; // Variable to track the completion of *this image's* phase 1

          // If the scroll has passed the image's calculated end point, the movement is complete (100%).
          if (progress >= phase1End) {
            phase1Progress = 1;
          } else {
            // Calculate a simple linear progress for this image's movement segment.
            const linearProgress =
              (progress - phase1Start) / (phase1End - phase1Start);
              
            // Apply an 'ease out' effect (cubic) to the linear progress. This makes the images
            // accelerate quickly and then slow down as they reach the center.
            phase1Progress = 1 - Math.pow(1 - linearProgress, 3);
          }

          // Move the image up from y=200 to y=-50 (a 250 unit movement) based on phase1Progress.
          y = 200 - phase1Progress * 250;
          rotation = initialRotation; // Keep the initial rotation.
        } 
        // If scroll is after phase 1 is complete (progress > 0.45) but before phase 2 starts.
        else {
          y = -50; // Keep the image centered vertically (where 200 - 250 = -50)
          rotation = initialRotation; // Keep the initial rotation.
        }
        
        // --- PHASE 2: Moving to final dispersed positions ---
        
        // Define the staggered starting point (progress value) for the second phase.
        const phaseTwoStartOffsets = [0.5, 0.55, 0.6, 0.65]
        const phase2Start = phaseTwoStartOffsets[index]
        // Define the end progress for the second phase, staggered before or at 0.95.
        const phase2End = Math.min(
            phase2Start + (0.95 - phase2Start) * 0.9, 0.95
        )
        // Get the target final X and Y positions from the array defined earlier.
        const finalX = spotlightImgFinalPos[index][0];
        const finalY = spotlightImgFinalPos[index][1];


        // If the scroll is within the main range for Phase 2 (0.5 to 0.95 global).
        if (progress >= phase2Start && progress <= 0.95){
            let phase2Progress;

            // If the scroll has passed the image's calculated end point, the movement is complete.
            if(progress >= phase2End){
                phase2Progress = 1;
            } else {
                // Calculate a simple linear progress for this image's phase 2 segment.
                const linearProgress = (progress - phase2Start) / (phase2End - phase2Start);
                // Apply the 'ease out' (cubic) effect again.
                phase2Progress = 1 - Math.pow(1- linearProgress, 3);
            }      
            
            // Interpolate the X position: move from the centered -50% to the finalX value.
            x = -50 + (finalX + 50) * phase2Progress;
            // Interpolate the Y position: move from the centered -50% to the finalY value.
            y = -50 + (finalY + 50) * phase2Progress;
            // Interpolate the rotation: move from the initialRotation to 0 degrees.
            rotation = initialRotation * (1 - phase2Progress)
        }
        // If scroll is after phase 2 is complete (progress > 0.95), ensure final state is set.
        else if(progress > 0.95){
            x = finalX; // Lock X to the final position.
            y = finalY; // Lock Y to the final position.
            rotation = 0; // Lock rotation to 0.
        } 

        // Apply the calculated x, y, and rotation values to the current image using GSAP's `set`.
        // `gsap.set` is used for instant, frame-by-frame updates without creating a timeline.
        // `transform: translate()` moves the image using its calculated percentages.
        gsap.set(img, {
          transform: `translate(${x}%, ${y}%) rotate(${rotation}deg)`,
        });
      });
    },
  });
});