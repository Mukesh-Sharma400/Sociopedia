import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";

/* A side column that scrolls with the page until its end, and then stays */
const Aside = (props) => {
  const ref = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const element = ref.current;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={ref}
      component="aside"
      position="sticky"
      top={`min(0px, calc(100vh - ${height}px))`}
      py={3}
      display="grid"
      gap={2}
      {...props}
    />
  );
};

export default Aside;
