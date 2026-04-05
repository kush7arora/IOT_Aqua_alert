// Treatment Action Decision Engine

function decideTreatments(reading) {
  const treatments = {
    sedimentFilter: {
      name: 'Sediment Filtration',
      active: false,
      reason: '',
      icon: '🪨',
    },
    carbonFilter: {
      name: 'Carbon Filtration',
      active: false,
      reason: '',
      icon: '⚫',
    },
    phBalancing: {
      name: 'pH Balancing',
      active: false,
      reason: '',
      icon: '⚗️',
    },
    uvSterilization: {
      name: 'UV Sterilization',
      active: false,
      reason: '',
      icon: '🔬',
    },
  };

  if (reading.turbidity > 30) {
    treatments.sedimentFilter.active = true;
    treatments.sedimentFilter.reason = `High turbidity detected (${reading.turbidity.toFixed(1)} NTU)`;
  }

  if (reading.tds > 400) {
    treatments.carbonFilter.active = true;
    treatments.carbonFilter.reason = `Elevated TDS level (${reading.tds.toFixed(1)} ppm)`;
  }

  if (reading.ph < 6.8 || reading.ph > 8.2) {
    treatments.phBalancing.active = true;
    treatments.phBalancing.reason = `pH out of optimal range (${reading.ph.toFixed(2)})`;
  }

  if (reading.orp < 400) {
    treatments.uvSterilization.active = true;
    treatments.uvSterilization.reason = `Low ORP indicates poor disinfection (${reading.orp.toFixed(1)} mV)`;
  }

  return treatments;
}

module.exports = { decideTreatments };
