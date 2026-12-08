import React from 'react';
import {Composition} from 'remotion';
import {Main, TOTAL} from './Main';
import {Bryan, BRYAN_TOTAL} from './Bryan';
import {Ciber, CIBER_TOTAL} from './Ciber';
import {Sri, SRI_TOTAL} from './Sri';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Conintesm" component={Main} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="SriEstadoTributario" component={Sri} durationInFrames={SRI_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="CiberseguridadReel" component={Ciber} durationInFrames={CIBER_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="BryanRealpe" component={Bryan} durationInFrames={BRYAN_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
