import { useState, useEffect, useRef } from 'react';

interface CountUpProps {
  end: number;
  duration?: number;
  start?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function CountUp({ 
  end, 
  duration = 2000, 
  start = 0, 
  decimals = 0,
  prefix = '',
  suffix = '',
  className = ''
}: CountUpProps) {
  const [count, setCount] = useState(start);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Simple timeout instead of intersection observer for now
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentCount = start + (end - start) * easeOutCubic;
      
      setCount(currentCount);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isVisible, end, start, duration]);

  const formatNumber = (num: number) => {
    return num.toFixed(decimals);
  };

  return (
    <span ref={ref} className={className}>
      {prefix}{formatNumber(count)}{suffix}
    </span>
  );
}

// Specialized components for different number types
export function CountUpCurrency({ value, className = '' }: { value: number; className?: string }) {
  const formatCurrency = (num: number) => {
    if (num >= 1e12) return { value: num / 1e12, suffix: 'T' };
    if (num >= 1e9) return { value: num / 1e9, suffix: 'B' };
    if (num >= 1e6) return { value: num / 1e6, suffix: 'M' };
    if (num >= 1e3) return { value: num / 1e3, suffix: 'K' };
    return { value: num, suffix: '' };
  };

  const { value: displayValue, suffix } = formatCurrency(value);

  return (
    <CountUp
      end={displayValue}
      decimals={2}
      prefix="$"
      suffix={suffix}
      className={className}
    />
  );
}

export function CountUpPercentage({ value, className = '' }: { value: number; className?: string }) {
  return (
    <CountUp
      end={value}
      decimals={2}
      prefix={value >= 0 ? '+' : ''}
      suffix="%"
      className={className}
    />
  );
}

export function CountUpPrice({ value, className = '' }: { value: number; className?: string }) {
  const formatPrice = (num: number) => {
    if (num >= 1000) return { value: num, decimals: 0 };
    if (num >= 1) return { value: num, decimals: 2 };
    return { value: num, decimals: 6 };
  };

  const { value: displayValue, decimals } = formatPrice(value);

  return (
    <CountUp
      end={displayValue}
      decimals={decimals}
      prefix="$"
      className={className}
    />
  );
}
