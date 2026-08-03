import React from "react";
import Header from "../components/home/Header";
import Steps from "../components/home/Steps";
import Description from "../components/home/Description";
import Faq from "../components/home/Faq";
import DeveloperSection from "../components/home/DeveloperSection";

const Home = () => {
  return (
    <div className="py-6">
      <Header />
      <Steps />
      <Description />
    
      <Faq /> 
      <DeveloperSection />
    </div>
  );
};

export default Home;