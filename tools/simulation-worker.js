import { simulateScenario } from '../js/sdk-scenarios.js';

self.onmessage = ({ data:{ spec, days, seeds, factors } }) => {
  try {
    for (const seed of seeds) for (const rentFactor of factors)
      self.postMessage({ result:simulateScenario(spec,{seed,days,rentFactor}) });
    self.postMessage({ done:true });
  } catch (error) {
    self.postMessage({ error:error.message });
  }
};
