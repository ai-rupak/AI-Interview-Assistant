import { MarqueImg } from '@/components/marquee-img';
import { Sparkles, ChevronRight } from 'lucide-react';
import Marquee from "react-fast-marquee";
import { Link } from 'react-router-dom';

// Mock components since we don't have the actual ones
const Container = ({ children, className = "" }:any) => (
  <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, className = "", ...props }:any) => (
  <button
    className={`inline-flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-all duration-200 transform hover:scale-105 ${className}`}
    {...props}
  >
    {children}
  </button>
);




const HomePage = () => {
  return (
    <div className="bg-black text-white min-h-screen">
      <div className="flex-col w-full pb-24">
        <Container>
          <div className=" pt-16">
            <h2 className="text-4xl text-center md:text-left md:text-7xl leading-tight">
              <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent font-extrabold md:text-8xl">
                AI Superpower
              </span>
              <span className="text-gray-400 font-extrabold block md:inline">
                - A better way to
              </span>
              <br />
              <span className="text-white font-bold text-3xl md:text-5xl">
                improve your interview chances and skills
              </span>
            </h2>

            <p className="mt-6 text-gray-300 text-lg max-w-2xl">
              Boost your interview skills and increase your success rate with
              AI-driven insights. Discover a smarter way to prepare, practice, and
              stand out in today's competitive job market.
            </p>
          </div>

          <div className="flex w-full items-center justify-center md:justify-start gap-16 py-12">
            <div className="text-center">
              <p className="text-4xl font-bold text-orange-500">
                250k+
              </p>
              <span className="text-lg text-gray-400 font-medium">
                Offers Received
              </span>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-orange-500">
                1.2M+
              </p>
              <span className="text-lg text-gray-400 font-medium">
                Interviews Aced
              </span>
            </div>
          </div>

          {/* Hero Image Section */}
          <div className="w-full mt-8 rounded-2xl bg-gradient-to-br from-gray-900 to-black h-[420px] border border-gray-800 overflow-hidden relative shadow-2xl">
            {/* Gradient overlay for hero effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-orange-500/20"></div>
            
            {/* Mock hero content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Sparkles className="w-12 h-12 text-white" />
                </div>
                <p className="text-2xl font-semibold text-white">AI Interview Assistant</p>
                <p className="text-gray-300">Practice. Perfect. Succeed.</p>
              </div>
            </div>

            <div className="absolute top-6 left-6 px-4 py-2 rounded-lg bg-black/60 backdrop-blur-md border border-gray-700">
              <span className="text-orange-400 font-semibold">Interviews Copilot©</span>
            </div>

            <div className="hidden md:block absolute w-80 bottom-6 right-6 px-6 py-4 rounded-xl bg-black/70 backdrop-blur-md border border-gray-700">
              <h3 className="text-orange-400 font-semibold text-lg">Developer Interview</h3>
              <p className="text-sm text-gray-300 mt-2">
                Get personalized questions, real-time feedback, and expert insights 
                tailored to your target role and experience level.
              </p>

              <Link to={"/generate"} className="w-full">
              <Button className="mt-4">
                Generate <Sparkles className="w-4 h-4" />
              </Button>
              </Link>
            </div>
          </div>
        </Container>

        {/* Marquee Section */}
        <div className="w-full my-16 py-8 bg-white">
          <Container>
            <p className="text-center text-gray-600 font-medium mb-8">Trusted by professionals at</p>
          </Container>
          <Marquee pauseOnHover>
            <MarqueImg img="img/logo/firebase.png" />
            <MarqueImg img="img/logo/meet.png" />
            <MarqueImg img="img/logo/zoom.png" />
            <MarqueImg img="img/logo/firebase.png" />
            <MarqueImg img="img/logo/microsoft.png" />
            <MarqueImg img="img/logo/meet.png" />
            <MarqueImg img="img/logo/tailwindcss.png" />
            <MarqueImg img="img/logo/microsoft.png" />
          </Marquee>
        </div>

        <Container className="py-16 space-y-12">
          <h2 className="text-3xl md:text-4xl text-center font-bold text-white max-w-4xl mx-auto leading-tight">
            Unleash your potential with{" "}
            <span className="text-orange-400">personalized AI insights</span>{" "}
            and targeted interview practice.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
            <div className="col-span-1 md:col-span-3">
              <div className="w-full h-96 rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto border border-orange-500/30">
                    <ChevronRight className="w-8 h-8 text-orange-400" />
                  </div>
                  <p className="text-gray-400">Professional Environment</p>
                  <p className="text-sm text-gray-500">Simulate real interview scenarios</p>
                </div>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-8 text-center md:text-left">
              <p className="text-xl text-gray-300 leading-relaxed">
                Transform the way you prepare, gain confidence, and boost your
                chances of landing your dream job. Let AI be your edge in
                today's competitive job market.
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-center md:justify-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-gray-300">Personalized feedback</span>
                </div>
                <div className="flex items-center justify-center md:justify-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-gray-300">Real-time analysis</span>
                </div>
                <div className="flex items-center justify-center md:justify-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-gray-300">Industry-specific questions</span>
                </div>
              </div>

              <div className="pt-4">
                <Link to={"/generate"} className="w-full">
                <Button className="w-full md:w-auto px-8 py-4 text-lg">
                  Start Practicing <Sparkles className="w-5 h-5" />
                </Button>
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
};

export default HomePage;