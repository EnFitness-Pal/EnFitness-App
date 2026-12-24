const RANKS = {
    Master: { image: require('../assets/rank/master.png'), color: '#E696F4' },
    Bronze: { image: require('../assets/rank/brozone.png'), color: '#DE947E' },
    Silver: { image: require('../assets/rank/silver.png'), color: '#A0B9E6' },
    Gold: { image: require('../assets/rank/gold.png'), color: '#E7D58D' },
    Platinum: { image: require('../assets/rank/platinum.png'), color: '#47B29C' },
    Diamond: { image: require('../assets/rank/diamond.png'), color: '#5EB3D4' },
};

const UNRANKED = { image: require('../assets/rank/unranked.png'), color: '#B5B5B5' };

export const rankImage = (tierName) => (RANKS[tierName] ?? UNRANKED).image;
export const rankColor = (tierName) => (RANKS[tierName] ?? UNRANKED).color;
