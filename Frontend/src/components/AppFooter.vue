<template>
  <v-footer
    class="filesButtons"
    height="40"
    app>
    <v-btn-group
      class="btnGroup">
      <v-btn
      @click="this.changeGen(item.id)"
      v-for="item in this.items"
      :key="item.title"
      :icon="item.icon"
      :title="item.title"
      density="compact"/>
    </v-btn-group>
    <v-btn @click="askToggleAll()" :disabled="nothingToToggle" title="Marcar/Desmarcar Todos" density="compact">
    Marcar/Desmarcar Todos
    </v-btn>
    <v-dialog v-model="toggleDialog" max-width="420">
      <v-card>
        <v-card-text>{{ toggleText }}</v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn @click="toggleDialog = false">Cancelar</v-btn>
          <v-btn @click="toggleAllPokemon()" color="#ff5b00" variant="flat">Aceptar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <div class="filter-buttons" display="flex"
  align-items="center"
  gap="10px" >
        <span class="mr-2 text-body-2 font-weight-medium">MOSTRAR:</span>
        <v-btn @click="setFilter('All')">Todos</v-btn>
        <v-btn @click="setFilter('Obtained')">Obtenidos</v-btn>
        <v-btn @click="setFilter('Missing')">Faltantes</v-btn>
      </div>
    <v-btn-group
      class="btnGroup">
      <v-btn
        key="Cargar datos"
        title="Cargar datos"
        density="compact">
        <input 
          type="file"
          id="json"
          ref="uploadedJson"
          @change="this.uploadData"
          accept=".json,application/json,text/plain">
      </v-btn>
      <v-btn
        @click="this.downloadData"
        key="Descargar datos"
        icon="mdi-content-save"
        title="Descargar datos"
        density="compact"/>
      <v-btn
      @click="this.downloadDataTXT"
        key="Descargar txt"
        icon="mdi-file-document-outline"
        title="Descargar txt"
        density="compact"/>
    </v-btn-group>
    <v-dialog v-model="uploadDialog" max-width="420">
      <v-card>
        <v-card-text>{{ uploadText }}</v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn @click="uploadDialog = false" color="#ff5b00" variant="flat">Aceptar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-footer>
</template>

<script>

import { useGenStore } from '@/store/genStore';
import { useDataStore } from '@/store/dataStore';
import { useTabStore } from '@/store/tabStore'; 
import { useFilterStore } from '@/store/filterStore';
import { canHave, isMega } from '@/utils/pokedex';

const markFields = ['captured', 'shiny', 'dark', 'purified', 'lucky', 'xxl', 'xxs'];
// Categorías que se agregaron después: los respaldos anteriores no las traen
const newFields = ['xxl', 'xxs'];

// Revisa un respaldo completo y devuelve sus pokémon por id. Si algo está mal, lanza un error con el motivo
function readBackup(text, knownIds) {
  let list;
  try {
    list = JSON.parse(text);
  } catch {
    throw new Error('El archivo está dañado o no es un JSON.');
  }
  if (!Array.isArray(list)) {
    throw new Error('El archivo no contiene una lista de pokémon.');
  }
  const backup = new Map();
  list.forEach((pokemon) => {
    // Los respaldos de mayo de 2024 traen posiciones vacías si se marcó alguna mega
    if (pokemon === null) {
      return;
    }
    const id = Number(pokemon.id);
    if (!knownIds.has(id)) {
      // Los primeros respaldos traen formas que la app nunca mostró y ya no están en la lista
      if (id > 10090 && id <= 10277) {
        return;
      }
      const detail = pokemon.id === undefined ? 'sin id' : `id ${pokemon.id}`;
      throw new Error(`El archivo tiene un pokémon que la app no conoce (${detail}).`);
    }
    const isMissing = (field) => newFields.includes(field) && pokemon[field] === undefined;
    if (markFields.some((field) => typeof pokemon[field] !== 'boolean' && !isMissing(field))) {
      throw new Error(`El pokémon con id ${id} tiene datos incompletos o dañados.`);
    }
    // En esos mismos respaldos la mega marcada está repetida: vale la última
    backup.set(id, pokemon);
  });
  if (backup.size === 0) {
    throw new Error('El archivo no tiene ningún pokémon.');
  }
  return backup;
}

  export default {
    data() {
      return {
        reader: '',
        jsonUpladed: '',
        dataStore: useDataStore(),
        genStore: useGenStore(),
        tabStore: useTabStore(),
        filterStore: useFilterStore(),
        // Cambio pendiente de confirmar en "Marcar/Desmarcar Todos"
        toggleDialog: false,
        toggleText: '',
        toggleList: [],
        toggleField: '',
        toggleValue: false,
        // Resultado de "Cargar datos"
        uploadDialog: false,
        uploadText: '',
        items: [
          {
            id: 1,
            title: 'Primera Generación',
            icon: 'mdi-numeric-1',
          },
          {
            id: 2,
            title: 'Segunda Generación',
            icon: 'mdi-numeric-2',
          },
          {
            id: 3,
            title: 'Tercera Generación',
            icon: 'mdi-numeric-3',
          },
          {
            id: 4,
            title: 'Cuarta Generación',
            icon: 'mdi-numeric-4',
          },
          {
            id: 5,
            title: 'Quinta Generación',
            icon: 'mdi-numeric-5',
          },
          {
            id: 6,
            title: 'Sexta Generación',
            icon: 'mdi-numeric-6',
          },
          {
            id: 7,
            title: 'Séptima Generación',
            icon: 'mdi-numeric-7',
          },
          {
            id: 8,
            title: 'Octava Generación',
            icon: 'mdi-numeric-8',
          },
          {
            id: 9,
            title: 'Novena Generación',
            icon: 'mdi-numeric-9',
          },
          {
            id: 10,
            title: 'Megas',
            icon: 'mdi-alpha-m-box-outline',
          },
        ],
      }
    },
    computed: {
      // Las megas no pueden ser oscuras: solo queda algo que cambiar si alguna ya estaba marcada
      nothingToToggle() {
        return this.tabStore.getTab() === 'Oscuro' && this.genStore.getGen() === 10
          && !this.dataStore.getListData().some((pokemon) => isMega(pokemon) && pokemon.dark);
      },
    },
    methods:{
      changeGen(selectedGen) {
        this.genStore.setGen(selectedGen);
      },
      async uploadData(event) {
        const file = event.target.files[0];
        if (!file) {
          return;
        }
        // Se vacía el selector para poder cargar el mismo archivo otra vez
        event.target.value = '';
        try {
          const text = await file.text().catch(() => {
            throw new Error('No se pudo leer el archivo.');
          });
          const pokemonList = this.dataStore.getListData();
          const backup = readBackup(text, new Set(pokemonList.map((pokemon) => Number(pokemon.id))));
          // Desde aquí el respaldo ya está validado. Solo se copian las marcas
          pokemonList.forEach((pokemon) => {
            const saved = backup.get(Number(pokemon.id));
            if (saved) {
              markFields.forEach((field) => {
                // Si el respaldo no trae la categoría, se queda lo que ya estaba marcado
                pokemon[field] = saved[field] ?? pokemon[field];
              });
            }
          });
          this.uploadText = `Se cargaron los datos de ${backup.size} pokémon.`;
        } catch (error) {
          this.uploadText = `No se cargó nada. ${error.message}`;
        }
        this.uploadDialog = true;
      },
      downloadData() {
        this.dataStore.downloadData();
      },
      downloadDataTXT() {
        this.dataStore.downloadDataTXT();
      },
      askToggleAll() {
        // Obtén la lista de Pokémon de la generación actual
        const pokemonList = this.dataStore.getListData();
        const primera = pokemonList.filter((item) => item.id <= 151);
        const segunda = pokemonList.filter((item) => item.id >= 152 && item.id <= 251);
        const tercera = pokemonList.filter((item) => item.id >= 252 && item.id <= 386);
        const cuarta = pokemonList.filter((item) => item.id >= 387 && item.id <= 493);
        const quinta = pokemonList.filter((item) => item.id >= 494 && item.id <= 649);
        const sexta = pokemonList.filter((item) => item.id >= 650 && item.id <= 721);
        const septima = pokemonList.filter((item) => item.id >= 722 && item.id <= 809);
        const octava = pokemonList.filter((item) => item.id >= 810 && item.id <= 905);
        const novena = pokemonList.filter((item) => item.id >= 906 && item.id <= 1025);
        const megas = pokemonList.filter((item) => item.name.includes("-mega") || item.name.includes("-primal"));
        const currentGen = this.genStore.getGen();
        const currentTab = this.tabStore.getTab();
        const tabMap = {
          'Normal' : 'captured',
          'Shiny' : 'shiny',
          'Oscuro': 'dark',
          'Purificado': 'purified',
          'Con suerte': 'lucky',
          'XXL': 'xxl',
          'XXS': 'xxs',
        }; 
        const genMap = {
          1: primera,
          2: segunda,
          3: tercera,
          4: cuarta,
          5: quinta,
          6: sexta,
          7: septima,
          8: octava,
          9: novena,
          10: megas,
        };
        const currentList = genMap[currentGen].filter(pokemon => canHave(pokemon, tabMap[currentTab]));
        // Verifica si hay al menos un Pokémon sin capturar
        const atLeastOneNotCaptured = currentList.some(pokemon => !pokemon[tabMap[currentTab]]);

        // Si al menos uno no está capturado, marca todos; de lo contrario, desmarca todos
        this.toggleList = currentList;
        this.toggleField = tabMap[currentTab];
        this.toggleValue = atLeastOneNotCaptured;

        const action = atLeastOneNotCaptured ? 'marcarán' : 'desmarcarán';
        const genTitle = this.items.find((item) => item.id === currentGen).title;
        const article = currentGen === 10 ? 'las' : 'la';
        this.toggleText = `Se ${action} todos los pokémon ${currentTab} de ${article} ${genTitle}`;
        this.toggleDialog = true;
      },
      toggleAllPokemon() {
        this.toggleList.forEach(pokemon => {
          pokemon[this.toggleField] = this.toggleValue;
        });
        this.toggleDialog = false;
      },
      setFilter(selectedFilter) {
        this.filterStore.setFilter(selectedFilter);
      }
    },
  }

</script>

<style>
.filesButtons {
  display: flex;
  justify-content: space-between;
}
.btnGroup {
  height: 40px !important;
}
</style>
