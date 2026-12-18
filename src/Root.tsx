import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ToothShort } from "./tooth/ToothShort";
import toothSong from "./tooth_song.json";
import { HandWashShort } from "./cuci-tangan/Video";
import cuciSong from "./cuci-tangan/song.json";
import { VeggieShort } from "./makan-sayur/Video";
import sayurSong from "./makan-sayur/song.json";
import { WaterShort } from "./minum-air/Video";
import airSong from "./minum-air/song.json";
import { NapShort } from "./tidur-siang/Video";
import napSong from "./tidur-siang/song.json";
import { TidyToysShort } from "./rapikan-mainan/Video";
import mainanSong from "./rapikan-mainan/song.json";
import { TrashShort } from "./buang-sampah/Video";
import sampahSong from "./buang-sampah/song.json";
import { MagicWordsShort } from "./terima-kasih/Video";
import tkSong from "./terima-kasih/song.json";
import { BathShort } from "./mandi/Video";
import mandiSong from "./mandi/song.json";
import { QueueShort } from "./antre/Video";
import antreSong from "./antre/song.json";
import { CrossingShort } from "./menyeberang/Video";
import menyeberangSong from "./menyeberang/song.json";
import { ShareShort } from "./berbagi/Video";
import berbagiSong from "./berbagi/song.json";
import { SaveWaterShort } from "./hemat-air/Video";
import hematAirSong from "./hemat-air/song.json";
import { BreakfastShort } from "./sarapan/Video";
import sarapanSong from "./sarapan/song.json";
import { ShoeShort } from "./pakai-sepatu/Video";
import sepatuSong from "./pakai-sepatu/song.json";
import { SneezeShort } from "./tutup-bersin/Video";
import bersinSong from "./tutup-bersin/song.json";
import { SorryShort } from "./minta-maaf/Video";
import maafSong from "./minta-maaf/song.json";
import { NailShort } from "./potong-kuku/Video";
import { PleaseShort } from "./bilang-tolong/Video";
import tolongSong from "./bilang-tolong/song.json";
import kukuSong from "./potong-kuku/song.json";
import { ScreenDistanceShort } from "./jarak-layar/Video";
import layarSong from "./jarak-layar/song.json";
import { FruitShort } from "./makan-buah/Video";
import buahSong from "./makan-buah/song.json";
import { GreetingShort } from "./beri-salam/Video";
import salamSong from "./beri-salam/song.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="ToothShort"
        component={ToothShort}
        durationInFrames={toothSong.durationInFrames}
        fps={toothSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="HandWashShort"
        component={HandWashShort}
        durationInFrames={cuciSong.durationInFrames}
        fps={cuciSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="VeggieShort"
        component={VeggieShort}
        durationInFrames={sayurSong.durationInFrames}
        fps={sayurSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="WaterShort"
        component={WaterShort}
        durationInFrames={airSong.durationInFrames}
        fps={airSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="NapShort"
        component={NapShort}
        durationInFrames={napSong.durationInFrames}
        fps={napSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="TidyToysShort"
        component={TidyToysShort}
        durationInFrames={mainanSong.durationInFrames}
        fps={mainanSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="TrashShort"
        component={TrashShort}
        durationInFrames={sampahSong.durationInFrames}
        fps={sampahSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="MagicWordsShort"
        component={MagicWordsShort}
        durationInFrames={tkSong.durationInFrames}
        fps={tkSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="BathShort"
        component={BathShort}
        durationInFrames={mandiSong.durationInFrames}
        fps={mandiSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="QueueShort"
        component={QueueShort}
        durationInFrames={antreSong.durationInFrames}
        fps={antreSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="CrossingShort"
        component={CrossingShort}
        durationInFrames={menyeberangSong.durationInFrames}
        fps={menyeberangSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="ShareShort"
        component={ShareShort}
        durationInFrames={berbagiSong.durationInFrames}
        fps={berbagiSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="SaveWaterShort"
        component={SaveWaterShort}
        durationInFrames={hematAirSong.durationInFrames}
        fps={hematAirSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="BreakfastShort"
        component={BreakfastShort}
        durationInFrames={sarapanSong.durationInFrames}
        fps={sarapanSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="ShoeShort"
        component={ShoeShort}
        durationInFrames={sepatuSong.durationInFrames}
        fps={sepatuSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="SneezeShort"
        component={SneezeShort}
        durationInFrames={bersinSong.durationInFrames}
        fps={bersinSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="SorryShort"
        component={SorryShort}
        durationInFrames={maafSong.durationInFrames}
        fps={maafSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="NailShort"
        component={NailShort}
        durationInFrames={kukuSong.durationInFrames}
        fps={kukuSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="PleaseShort"
        component={PleaseShort}
        durationInFrames={tolongSong.durationInFrames}
        fps={tolongSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="ScreenDistanceShort"
        component={ScreenDistanceShort}
        durationInFrames={layarSong.durationInFrames}
        fps={layarSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="FruitShort"
        component={FruitShort}
        durationInFrames={buahSong.durationInFrames}
        fps={buahSong.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="GreetingShort"
        component={GreetingShort}
        durationInFrames={salamSong.durationInFrames}
        fps={salamSong.fps}
        width={1080}
        height={1920}
      />
    </>
  );
};
