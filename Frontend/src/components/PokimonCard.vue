<template>
  <v-card
    @click="this.pressPokemon"
    class="pokemonCard"
    :style="{
      display: this.showPokimon ? 'block' : 'none' ,
      border: this.getBorder,
      width: this.isMega ? '220px' : '180px',
      height: this.isMega ? '250px' : '210px'}">
    <v-img
      :alt="this.name"
      :src="this.imgUrl + this.id + '.png'"/>
    <v-card-text class="name">{{ isMega ? this.getName : '#' + this.id + ' - ' + this.getName }}</v-card-text>
  </v-card>
</template>
  
<script>
import { useFilterStore } from '@/store/filterStore';
import { useDataStore } from '@/store/dataStore';

// Nombres que no se pueden deducir del interno: el guion es parte del nombre, o les falta el apóstrofo o las tildes
const specialNames = {
  'nidoran-f': 'Nidoran ♀',
  'nidoran-m': 'Nidoran ♂',
  'farfetchd': "Farfetch'd",
  'mr-mime': 'Mr. Mime',
  'ho-oh': 'Ho-Oh',
  'mime-jr': 'Mime Jr.',
  'porygon-z': 'Porygon-Z',
  'flabebe': 'Flabébé',
  'type-null': 'Type: Null',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  'tapu-koko': 'Tapu Koko',
  'tapu-lele': 'Tapu Lele',
  'tapu-bulu': 'Tapu Bulu',
  'tapu-fini': 'Tapu Fini',
  'sirfetchd': "Sirfetch'd",
  'mr-rime': 'Mr. Rime',
  'wo-chien': 'Wo-Chien',
  'chien-pao': 'Chien-Pao',
  'ting-lu': 'Ting-Lu',
  'chi-yu': 'Chi-Yu',
  'meowstic-male-mega': 'Meowstic ♂ Mega',
  'meowstic-female-mega': 'Meowstic ♀ Mega',
};

export default {
  props: {
    id: String,
    name: String,
    captured: Boolean,
    shiny: Boolean,
    dark: Boolean,
    purified: Boolean,
    lucky: Boolean,
    xxl: Boolean,
    xxs: Boolean,
    tab: String,
  },
  data: () => ({
    jsonToChange: {},
    dataStore: useDataStore(),
    filterStore: useFilterStore(),
    imgUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/',
  }),
  computed: {
    isMega() {
      return this.name.includes('-mega') || this.name.includes('-primal');
    },
    filter() {
      return this.filterStore.getFilter();
    },  
    showPokimon() {
      if (this.filter == 'All') {
        return true;
      }
      if (this.filter == 'Obtained') {
        if (this.tab == 'Normal' && this.captured) {
          return true; 
        } else if (this.tab == 'Shiny' && this.shiny) {
          return true; 
        } else if (this.tab == 'Oscuro' && this.dark) {
          return true; 
        } else if (this.tab == 'Purificado' && this.purified) {
          return true; 
        } else if (this.tab == 'Con suerte' && this.lucky) {
          return true;
        } else if (this.tab == 'XXL' && this.xxl) {
          return true;
        } else if (this.tab == 'XXS' && this.xxs) {
          return true;
        } else {
          return false;
        }
      }
      if (this.filter == 'Missing') {
        if (this.tab == 'Normal' && !this.captured) {
          return true; 
        } else if (this.tab == 'Shiny' && !this.shiny) {
          return true; 
        } else if (this.tab == 'Oscuro' && !this.dark) {
          return true; 
        } else if (this.tab == 'Purificado' && !this.purified) {
          return true; 
        } else if (this.tab == 'Con suerte' && !this.lucky) {
          return true;
        } else if (this.tab == 'XXL' && !this.xxl) {
          return true;
        } else if (this.tab == 'XXS' && !this.xxs) {
          return true;
        } else {
          return false;
        }
      }
     
    },
    getBorder() {
      if (this.tab == 'Normal' && this.captured) {
        return '2px solid blue'; 
      } else if (this.tab == 'Shiny' && this.shiny) {
        return '2px solid gold'; 
      } else if (this.tab == 'Oscuro' && this.dark) {
        return '2px solid purple'; 
      } else if (this.tab == 'Purificado' && this.purified) {
        return '2px solid white'; 
      } else if (this.tab == 'Con suerte' && this.lucky) {
        return '2px solid green';
      } else if (this.tab == 'XXL' && this.xxl) {
        return '2px solid red';
      } else if (this.tab == 'XXS' && this.xxs) {
        return '2px solid cyan';
      } else {
        return '';
      }
    },
    getName() {
      if (specialNames[this.name]) {
        return specialNames[this.name];
      }
      // En megas, primigenias y novena generación se muestra el nombre completo; en el resto se quita la forma
      const showFullName = this.isMega || (Number(this.id) < 10000 && Number(this.id) > 980);
      const name = showFullName ? this.name.replaceAll('-', ' ') : this.name.split('-')[0];
      return name.replace(/(^| )[a-z]/g, (letter) => letter.toUpperCase());
    },
  },
  methods: {
    correctTab(attrChecked) {
      if (attrChecked == 'captured' && this.tab == 'Normal') {
        return true;
      } else if (attrChecked == 'shiny' && this.tab == 'Shiny') {
        return true;
      } else if (attrChecked == 'dark' && this.tab == 'Oscuro') {
        return true;
      } else if (attrChecked == 'purified' && this.tab == 'Purificado') {
        return true;
      } else if (attrChecked == 'lucky' && this.tab == 'Con suerte') {
        return true;
      } else if (attrChecked == 'xxl' && this.tab == 'XXL') {
        return true;
      } else if (attrChecked == 'xxs' && this.tab == 'XXS') {
        return true;
      } else {
        return false;
      }
    },
    pressPokemon() {
      this.jsonToChange = {
        id: Number(this.id),
        name: this.name,
        captured: this.correctTab('captured') ? !this.captured : this.captured,
        shiny: this.correctTab('shiny') ? !this.shiny : this.shiny,
        dark: this.correctTab('dark') ? !this.dark : this.dark,
        purified: this.correctTab('purified') ? !this.purified : this.purified,
        lucky: this.correctTab('lucky') ? !this.lucky : this.lucky,
        xxl: this.correctTab('xxl') ? !this.xxl : this.xxl,
        xxs: this.correctTab('xxs') ? !this.xxs : this.xxs,
      };
      this.dataStore.replacePokemonData(this.jsonToChange);
    },
  },
}
</script>
  
<style>

.pokemonCard{
  width: 180px;
  height: 210px;
  margin: 6px;
  text-align: center;
}

.name {
  margin-top: -1rem;
}

</style>