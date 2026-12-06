export class CutsceneSequencer {
  constructor(THREE, camera, ui, actorLookup, getFollowPose, onState) {
    this.THREE = THREE;
    this.camera = camera;
    this.ui = ui;
    this.actorLookup = actorLookup;
    this.getFollowPose = getFollowPose;
    this.onState = onState || function () {};
    this.active = false;
    this.transitioning = false;
    this.elapsed = 0;
    this.transitionTime = 0;
    this.transitionDuration = 1.5;
    this.skipHeld = 0;
    this.canSkip = true;
    this.keyframes = [];
    this.positionCurve = null;
    this.lookCurve = null;
    this.onComplete = null;
    this.lastDialogue = "";
    this.lastActorState = "";
    this.startPose = null;
    this.endPose = null;
  }

  vector(value) {
    return new this.THREE.Vector3(value[0], value[1], value[2]);
  }

  play(config) {
    if (this.active || this.transitioning) return false;
    if (!Array.isArray(config.keyframes) || config.keyframes.length < 2) {
      throw new Error("A cutscene needs at least two camera keyframes.");
    }
    this.config = config;
    this.keyframes = config.keyframes.slice().sort((a, b) => a.timestamp - b.timestamp);
    this.duration = this.keyframes[this.keyframes.length - 1].timestamp;
    this.elapsed = 0;
    this.skipHeld = 0;
    this.canSkip = config.skippable !== false;
    this.onComplete = config.onComplete || null;
    this.lastDialogue = "";
    this.lastActorState = "";
    const positions = this.keyframes.map(frame => this.vector(frame.cameraPosition));
    const targets = this.keyframes.map(frame => this.vector(frame.cameraLookAt));
    this.positionCurve = new this.THREE.CatmullRomCurve3(positions, false, "centripetal");
    this.lookCurve = new this.THREE.CatmullRomCurve3(targets, false, "centripetal");
    this.startPose = {
      position: this.camera.position.clone(),
      quaternion: this.camera.quaternion.clone(),
      fov: this.camera.fov
    };
    this.active = true;
    this.transitioning = false;
    this.ui.setCinematic(true, false, this.canSkip);
    this.onState("CUTSCENE");
    this.applyFrame(0);
    return true;
  }

  setSkipHeld(held) {
    this.skipHeld = held ? Math.max(this.skipHeld, 0.001) : 0;
  }

  applyActorFrame(frame) {
    const list = frame.characterAnimations || [];
    const stateKey = JSON.stringify(list);
    if (stateKey === this.lastActorState) return;
    this.lastActorState = stateKey;
    for (const action of list) {
      const actor = this.actorLookup(action.actor);
      if (!actor) continue;
      if (action.expression && actor.setExpression) actor.setExpression(action.expression);
      if (action.animation && actor.animator) actor.animator.play(action.animation, action.duration || (action.animation === "talk" ? 2.6 : 1.0));
      if (action.position) actor.root.position.set(action.position[0], action.position[1] || 0, action.position[2]);
      if (typeof action.rotation === "number") actor.root.rotation.y = action.rotation;
    }
  }

  applyPaths(time) {
    const paths = this.config.actorPaths || [];
    for (const path of paths) {
      const actor = this.actorLookup(path.actor);
      if (!actor || !path.points || path.points.length < 2) continue;
      const points = path.points;
      let left = points[0];
      let right = points[points.length - 1];
      for (let i = 0; i < points.length - 1; i++) {
        if (time >= points[i].time && time <= points[i + 1].time) {
          left = points[i];
          right = points[i + 1];
          break;
        }
      }
      const span = Math.max(0.001, right.time - left.time);
      let t = this.THREE.MathUtils.clamp((time - left.time) / span, 0, 1);
      t = t * t * (3 - 2 * t);
      actor.root.position.lerpVectors(this.vector(left.position), this.vector(right.position), t);
      const visibilityPoints = points.filter(point => point.visible !== undefined);
      if (visibilityPoints.length) {
        let visible = visibilityPoints[0].visible;
        for (const point of visibilityPoints) {
          if (time >= point.time) visible = point.visible;
          else break;
        }
        actor.root.visible = visible;
      }
      if (left.rotation !== undefined && right.rotation !== undefined) {
        actor.root.rotation.y = this.THREE.MathUtils.lerp(left.rotation, right.rotation, t);
      }
    }
  }

  applyFrame(time) {
    const normalized = this.THREE.MathUtils.clamp(time / Math.max(this.duration, 0.001), 0, 1);
    const cameraPosition = this.positionCurve.getPoint(normalized);
    const cameraTarget = this.lookCurve.getPoint(normalized);
    this.camera.position.copy(cameraPosition);
    this.camera.lookAt(cameraTarget);

    let a = this.keyframes[0];
    let b = this.keyframes[this.keyframes.length - 1];
    for (let i = 0; i < this.keyframes.length - 1; i++) {
      if (time >= this.keyframes[i].timestamp && time <= this.keyframes[i + 1].timestamp) {
        a = this.keyframes[i];
        b = this.keyframes[i + 1];
        break;
      }
    }
    const f = this.THREE.MathUtils.clamp(
      (time - a.timestamp) / Math.max(0.001, b.timestamp - a.timestamp),
      0,
      1
    );
    const eased = f * f * (3 - 2 * f);
    this.camera.fov = this.THREE.MathUtils.lerp(a.fov || 58, b.fov || 58, eased);
    this.camera.updateProjectionMatrix();

    const dialogue = a.dialogueLine || "";
    const speaker = a.speaker || "";
    const subtitleKey = speaker + "|" + dialogue;
    if (subtitleKey !== this.lastDialogue) {
      this.lastDialogue = subtitleKey;
      this.ui.setSubtitle(speaker, dialogue);
    }
    this.applyActorFrame(a);
    this.applyPaths(time);
  }

  beginReturn() {
    if (!this.active) return;
    this.active = false;
    this.transitioning = true;
    this.transitionTime = 0;
    const follow = this.getFollowPose();
    this.endPose = {
      position: follow.position.clone(),
      quaternion: follow.quaternion.clone(),
      fov: follow.fov
    };
    this.startPose = {
      position: this.camera.position.clone(),
      quaternion: this.camera.quaternion.clone(),
      fov: this.camera.fov
    };
    this.ui.setSubtitle("", "");
    this.ui.setCinematic(false, true);
    this.onState("TRANSITION");
  }

  update(dt) {
    if (this.active) {
      this.elapsed += dt;
      if (this.canSkip && this.skipHeld > 0) {
        this.skipHeld += dt;
        this.ui.setSkipProgress(Math.min(1, this.skipHeld / 0.85));
        if (this.skipHeld >= 0.85) this.elapsed = this.duration;
      } else {
        this.ui.setSkipProgress(0);
      }
      this.applyFrame(Math.min(this.elapsed, this.duration));
      if (this.elapsed >= this.duration) {
        const callback = this.onComplete;
        if (this.config.returnToFollow === false) {
          this.active = false;
          this.onComplete = null;
          this.ui.setSubtitle("", "");
          this.ui.setSkipProgress(0);
          if (callback) {
            callback();
          } else {
            this.ui.setCinematic(false, false);
            this.onState("PLAYING");
          }
        } else {
          this.beginReturn();
          this.pendingComplete = callback;
        }
      }
      return;
    }

    if (this.transitioning) {
      this.transitionTime += dt;
      const t = this.THREE.MathUtils.clamp(this.transitionTime / this.transitionDuration, 0, 1);
      const smooth = t * t * (3 - 2 * t);
      const follow = this.getFollowPose();
      const dynamicTarget = follow.position;
      this.camera.position.lerpVectors(this.startPose.position, dynamicTarget, smooth);
      const targetQuaternion = follow.quaternion;
      this.camera.quaternion.copy(this.startPose.quaternion).slerp(targetQuaternion, smooth);
      this.camera.fov = this.THREE.MathUtils.lerp(this.startPose.fov, follow.fov, smooth);
      this.camera.updateProjectionMatrix();
      this.ui.setCinematicProgress(1 - smooth);
      if (t >= 1) {
        this.transitioning = false;
        this.ui.setCinematic(false, false);
        this.onState("PLAYING");
        const callback = this.pendingComplete;
        this.pendingComplete = null;
        if (callback) callback();
      }
    }
  }

  dispose() {
    this.active = false;
    this.transitioning = false;
    this.keyframes = [];
    this.positionCurve = null;
    this.lookCurve = null;
  }
}
