import React from "react";
import { motion } from "framer-motion";

export function FlipText({
  children,
  duration = 0.5,
  delay = 0,
  className = "",
  ...props
}) {
  const words = children.split(" ");

  return (
    <div className={`flex flex-wrap ${className}`} {...props}>
      {words.map((word, i) => (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", marginRight: "8px" }}>
          <motion.span
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              delay: delay + i * 0.1,
              duration: duration,
              ease: [0.33, 1, 0.68, 1],
            }}
            style={{ display: "inline-block", willChange: "transform" }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </div>
  );
}
