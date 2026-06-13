export interface StepConfig {
  id: string;
  name: string;
  targetType: 'reps' | 'seconds';
  goal: number;
  description: string;
  stepValue: string;
}

export const PUSH_STEPS: StepConfig[] = [
  { id: 'PUSH_01', name: 'Incline Push-ups', targetType: 'reps', goal: 15, stepValue: '1.0', description: 'Place hands on an elevated surface like a bench or bed. Keep body straight from head to heels. Lower chest to the surface and push back up. Unlock Requirement: 1 unbroken set of 15 reps' },
  { id: 'PUSH_02', name: 'Regular Flat Push-ups', targetType: 'reps', goal: 15, stepValue: '2.0', description: 'Hands flat on the floor, shoulder-width apart. Keep your core tight, lower your body until chest is just above ground, and push back up. Unlock Requirement: 1 unbroken set of 15 reps' },
  { id: 'PUSH_03', name: 'Close-Grip Push-ups', targetType: 'reps', goal: 12, stepValue: '3.0', description: 'Hands shoulder-width or slightly narrower, ensuring elbows brush along your ribs as you descend. Crucial for protecting the rotator cuff during high-velocity arm actions. Unlock Requirement: 1 unbroken set of 12 reps' },
  { id: 'PUSH_04', name: 'Narrow Push-ups', targetType: 'reps', goal: 10, stepValue: '4.0', description: 'Move hands to about 3 inches apart. Focus on triceps activation while keeping the elbows pointing strictly backward. Unlock Requirement: 1 unbroken set of 10 reps' },
  { id: 'PUSH_05', name: 'Diamond Push-ups', targetType: 'reps', goal: 10, stepValue: '5.0', description: 'Index fingers and thumbs touching to form a diamond shape under your chest. Lower chest directly to the hands. Unlock Requirement: 1 unbroken set of 10 reps' },
  { id: 'PUSH_06', name: 'Decline Push-ups', targetType: 'reps', goal: 15, stepValue: '6.0', description: 'Feet elevated on a bench or chair, hands shoulder-width on the ground. Lower chest to the floor and push up, keeping a tight hollow body position. Unlock Requirement: 1 unbroken set of 15 reps' },
  { id: 'PUSH_07', name: 'Wall Pike Holds', targetType: 'seconds', goal: 60, stepValue: '7.0', description: 'Feet on wall, hips bent exactly 90 degrees forming an inverted L. Push the ground away aggressively with straight arms. Unlock Requirement: 60-second continuous hold' },
  { id: 'PUSH_08', name: 'Wall-Supported Handstand Hold', targetType: 'seconds', goal: 45, stepValue: '8.0', description: 'Kick up or walk chest to the wall. Lock out the elbows, shrug shoulders to the ears, and hold a perfectly straight line from hands to toes. Unlock Requirement: 45-second continuous hold' },
  { id: 'PUSH_09', name: 'Wall-Supported Handstand Push-up Negatives', targetType: 'reps', goal: 5, stepValue: '9.0', description: 'Lowering phase only: from a wall handstand, take a slow 3-second descent until your head lightly touches the floor. Kick back up to reset. Unlock Requirement: 1 unbroken set of 5 reps' },
  { id: 'PUSH_10', name: 'Freestanding Handstand Push-ups', targetType: 'reps', goal: 1, stepValue: '10.0', description: 'Kick up freely. Lower your body under control until the head taps the floor, and press back up to a full handstand lockout. APEX Goal. Unlock Requirement: 1 unbroken set of 1 reps' }
];

export const PULL_STEPS: StepConfig[] = [
  { id: 'PULL_01', name: 'Active Dead Hangs', targetType: 'seconds', goal: 60, stepValue: '1.0', description: 'Hang from the bar. Shoulders must be actively engaged (pulled down and away from ears), not relaxed. Focus on breathing and grip. Unlock Requirement: 60-second continuous hold' },
  { id: 'PULL_02', name: 'Scapular Pull-ups', targetType: 'reps', goal: 10, stepValue: '2.0', description: 'From a dead hang, shrug your shoulder blades down and together without bending your arms. Pause and lower back to dead hang. Unlock Requirement: 1 unbroken set of 10 reps' },
  { id: 'PULL_03', name: 'Inverted Body Rows', targetType: 'reps', goal: 12, stepValue: '3.0', description: 'Using a high bar, rings, or sturdy table, plant feet firmly on the floor. Pull chest straight to the bar, retracting the shoulder blades fully. Unlock Requirement: 1 unbroken set of 12 reps' },
  { id: 'PULL_04', name: 'Low Inverted Body Rows', targetType: 'reps', goal: 10, stepValue: '4.0', description: 'Using a low bar or rings, with your body completely horizontal to the floor. Feet elevated if necessary. Pull chest to the bar. Unlock Requirement: 1 unbroken set of 10 reps' },
  { id: 'PULL_05', name: 'Chin-up Negatives', targetType: 'reps', goal: 5, stepValue: '5.0', description: 'Jump to the top position (chin over bar) using an underhand grip, and perform a slow, controlled 5-second descent back to a dead hang. Unlock Requirement: 1 unbroken set of 5 reps' },
  { id: 'PULL_06', name: 'Band-Assisted Pull-ups', targetType: 'reps', goal: 8, stepValue: '6.0', description: 'Use a resistance band around your foot/knee for assistance. Perform a full range of motion overhand pull-up, chest to bar. Unlock Requirement: 1 unbroken set of 8 reps' },
  { id: 'PULL_07', name: 'Strict Chin-ups', targetType: 'reps', goal: 5, stepValue: '7.0', description: 'Underhand grip, hands shoulder-width. Start from a dead hang and pull your chin over the bar without swinging or kicking. Unlock Requirement: 1 unbroken set of 5 reps' },
  { id: 'PULL_08', name: 'Strict Pull-ups', targetType: 'reps', goal: 8, stepValue: '8.0', description: 'Overhand grip, slightly wider than shoulder-width. Start from a dead hang and pull upward smoothly until chin clears the bar. Unlock Requirement: 1 unbroken set of 8 reps' },
  { id: 'PULL_09', name: 'Explosive High Pull-ups', targetType: 'reps', goal: 5, stepValue: '9.0', description: 'Pulling as fast and explosively as possible, driving the elbows down and back to physically touch your chest to the bar. Unlock Requirement: 1 unbroken set of 5 reps' },
  { id: 'PULL_10', name: 'Strict Bar Muscle-Up', targetType: 'reps', goal: 1, stepValue: '10.0', description: 'Explosive high pull transitioning immediately into a dip over the bar. Strict form, no kipping or leg swinging. APEX Goal. Unlock Requirement: 1 unbroken set of 1 reps' }
];

export const CORE_STEPS: StepConfig[] = [
  { id: 'CORE_01', name: 'Standard Forearm Plank', targetType: 'seconds', goal: 60, stepValue: '1.0', description: 'Forearms and toes on the floor. Body in a straight line, glutes squeezed, and core absolutely locked. Unlock Requirement: 60-second continuous hold' },
  { id: 'CORE_02', name: 'Hollow Body Hold', targetType: 'seconds', goal: 45, stepValue: '2.0', description: 'Lie on your back, press lower back glued flat to the floor. Raise straight legs slightly, arms extended overhead, forming a shallow bowl shape. Unlock Requirement: 45-second continuous hold' },
  { id: 'CORE_03', name: 'L-Sit Hold', targetType: 'seconds', goal: 30, stepValue: '3.0', description: 'Supported on chairs or parallel bars. Depress shoulders, keep knees tucked slightly or fully straight, holding legs parallel to the floor. Unlock Requirement: 30-second continuous hold' },
  { id: 'CORE_04', name: 'Hanging Knee Raises', targetType: 'reps', goal: 15, stepValue: '4.0', description: 'Hang from a bar, actively engaging the shoulders. Pull knees up toward your chest using your core, resisting any swinging motion. Unlock Requirement: 1 unbroken set of 15 reps' },
  { id: 'CORE_05', name: 'Hanging Straight Leg Raises', targetType: 'reps', goal: 10, stepValue: '5.0', description: 'Hang from a bar. Keep legs perfectly straight and toes pointed, lifting them to a strict 90-degree angle relative to your torso. Unlock Requirement: 1 unbroken set of 10 reps' },
  { id: 'CORE_06', name: 'Strict Toes-to-Bar', targetType: 'reps', goal: 8, stepValue: '6.0', description: 'Hang from a bar. Slowly and strictly raise straight legs all the way up until your toes touch the bar. No swinging or momentum. Unlock Requirement: 1 unbroken set of 8 reps' },
  { id: 'CORE_07', name: 'Tuck Dragon Flags', targetType: 'reps', goal: 5, stepValue: '7.0', description: 'Lie flat, gripping a stationary object behind your head. With knees tucked to chest, raise hips to form a straight line to the shoulders. Unlock Requirement: 1 unbroken set of 5 reps' },
  { id: 'CORE_08', name: 'Full Dragon Flags', targetType: 'reps', goal: 5, stepValue: '8.0', description: 'Lie flat, grip an object behind you. Raise your entire body, straight as a board, pivoting exclusively on your shoulders/upper back. Unlock Requirement: 1 unbroken set of 5 reps' },
  { id: 'CORE_09', name: 'Human Flag', targetType: 'seconds', goal: 10, stepValue: '9.0', description: 'Grip a sturdy vertical pole (mixed upper/lower grip). Tuck or straddle legs, holding your entire body horizontal to the ground laterally. Unlock Requirement: 10-second continuous hold' },
  { id: 'CORE_10', name: 'Full Human Flag Hold', targetType: 'seconds', goal: 10, stepValue: '10.0', description: 'Hold sideways on a pole with legs fully extended and perfectly straight. Engage obliques and pushing/pulling arm power. APEX Goal. Unlock Requirement: 10-second continuous hold' }
];

export const GRIP_STEPS: StepConfig[] = [
  { id: 'GRIP_01', name: '45° Dumbbell Static Hold', targetType: 'seconds', goal: 60, stepValue: '1.0', description: 'Hold a dumbbell in each hand by your sides at a 45-degree angle (away from the leg). Squeeze the handles aggressively. Unlock Requirement: 60-second continuous hold per arm' },
  { id: 'GRIP_02', name: 'Heavy 45° Dumbbell Hold', targetType: 'seconds', goal: 45, stepValue: '2.0', description: 'Increase your baseline dumbbell weight from the previous step by 15-20%. Maintain the strict static hold away from the leg. Unlock Requirement: 45-second continuous hold per arm' },
  { id: 'GRIP_03', name: 'Towel Dead Hangs', targetType: 'seconds', goal: 45, stepValue: '3.0', description: 'Loop two thick towels over a pull-up bar. Grip the fabric tightly and perform an active dead hang to build immense crush grip strength. Unlock Requirement: 45-second continuous hold' },
  { id: 'GRIP_04', name: 'One-Arm Active Hangs', targetType: 'seconds', goal: 20, stepValue: '4.0', description: 'Hang from a bar using only one arm. Keep the shoulder pulled down (active) and prevent your body from wildly spinning. Unlock Requirement: 20-second continuous hold per arm' },
  { id: 'GRIP_05', name: 'False Grip Pull-ups', targetType: 'reps', goal: 5, stepValue: '5.0', description: 'Mount rings or a bar with wrists curled entirely over the top (the false grip). Perform strict pull-ups maintaining this deep wrist position. APEX Goal. Unlock Requirement: 1 unbroken set of 5 reps' }
];
