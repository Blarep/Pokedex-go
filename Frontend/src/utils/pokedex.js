export const isMega = (pokemon) => pokemon.name.includes('-mega') || pokemon.name.includes('-primal');

// Una mega no puede ser oscura. Si ya estaba marcada, se sigue mostrando para poder desmarcarla
export const canHave = (pokemon, field) => field !== 'dark' || !isMega(pokemon) || pokemon.dark;
