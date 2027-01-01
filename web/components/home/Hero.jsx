import RegisterLink from '../RegisterLink';
import Boat from './Boat';
import Sky from './Sky';

const CLOUDS = [[-6, 4, 30, 12, 38, 0.8], [24, -6, 26, 18, 54, 0.7], [70, 2, 32, 16, 46, 0.75], [-12, 52, 36, 20, 60, 0.75], [34, 72, 40, 22, 50, 0.8], [80, 60, 30, 14, 42, 0.85]];

export default function Hero() {
  return (
    <header className="hero">
      <Sky clouds={CLOUDS} />
      <img className="logo" src="/images/logo.webp" alt="The Art of Living" width="870" height="366" />
      <div className="words">
        <p className="tag" id="tag">Life is the Ultimate High!</p>
        <p className="live">Feel it Live, Keralam.</p>
        <p className="when">15 February 2027, 10 AM to 1 PM<br />Rajiv Gandhi Indoor Stadium, Kochi</p>
        <div className="count" id="count">
          <div className="tide" id="tide" aria-hidden="true">
            <svg viewBox="0 0 400 20" preserveAspectRatio="none">
              <path className="ahead" d="M0,10.0 5,8.4 10,6.8 15,5.5 20,4.3 25,3.5 30,3.1 35,3.0 40,3.3 45,4.0 50,5.1 55,6.3 60,7.8 65,9.5 70,11.1 75,12.7 80,14.1 85,15.3 90,16.2 95,16.8 100,17.0 105,16.8 110,16.2 115,15.3 120,14.1 125,12.7 130,11.1 135,9.5 140,7.8 145,6.3 150,5.1 155,4.0 160,3.3 165,3.0 170,3.1 175,3.5 180,4.3 185,5.5 190,6.8 195,8.4 200,10.0 205,11.6 210,13.2 215,14.5 220,15.7 225,16.5 230,16.9 235,17.0 240,16.7 245,16.0 250,14.9 255,13.7 260,12.2 265,10.5 270,8.9 275,7.3 280,5.9 285,4.7 290,3.8 295,3.2 300,3.0 305,3.2 310,3.8 315,4.7 320,5.9 325,7.3 330,8.9 335,10.5 340,12.2 345,13.7 350,14.9 355,16.0 360,16.7 365,17.0 370,16.9 375,16.5 380,15.7 385,14.5 390,13.2 395,11.6 400,10.0" />
              <path className="rowed" d="M0,10.0 5,8.4 10,6.8 15,5.5 20,4.3 25,3.5 30,3.1 35,3.0 40,3.3 45,4.0 50,5.1 55,6.3 60,7.8 65,9.5 70,11.1 75,12.7 80,14.1 85,15.3 90,16.2 95,16.8 100,17.0 105,16.8 110,16.2 115,15.3 120,14.1 125,12.7 130,11.1 135,9.5 140,7.8 145,6.3 150,5.1 155,4.0 160,3.3 165,3.0 170,3.1 175,3.5 180,4.3 185,5.5 190,6.8 195,8.4 200,10.0 205,11.6 210,13.2 215,14.5 220,15.7 225,16.5 230,16.9 235,17.0 240,16.7 245,16.0 250,14.9 255,13.7 260,12.2 265,10.5 270,8.9 275,7.3 280,5.9 285,4.7 290,3.8 295,3.2 300,3.0 305,3.2 310,3.8 315,4.7 320,5.9 325,7.3 330,8.9 335,10.5 340,12.2 345,13.7 350,14.9 355,16.0 360,16.7 365,17.0 370,16.9 375,16.5 380,15.7 385,14.5 390,13.2 395,11.6 400,10.0" />
            </svg>
            <div className="rower"><Boat /></div>
          </div>
        </div>
        <div className="foot"><RegisterLink /></div>
      </div>
      <div className="side">
        <h1 className="photo">
          <img src="/images/hero.jpg" fetchPriority="high" alt="Vibes 2.0: GenZ with Gurudev. Gurudev Sri Sri Ravi Shankar smiling against a bright, cloudy sky" width="1676" height="1408" />
        </h1>
        <div className="clock" id="clock" role="timer" aria-label="Time until 10 AM, 15 February 2027">
          <div><b id="d">00</b>days</div>
          <div><b id="h">00</b>hours</div>
          <div><b id="m">00</b>minutes</div>
          <div><b id="s">00</b>seconds</div>
        </div>
      </div>
    </header>
  );
}
