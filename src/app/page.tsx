
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function OffMarketXchange() {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />

            <main className="flex-1">
                <section className="bg-blue-600 text-white py-20 px-4 md:px-8">
                    <div className="container mx-auto text-center">
                        <h1 className="text-4xl md:text-6xl font-bold mb-4">The Premier Off-Market Property Exchange for Professionals</h1>
                        <p className="text-lg md:text-xl mb-8">Gain access to exclusive listings and powerful tools designed for the modern real estate professional.</p>
                        <div className="flex justify-center gap-4">
                            <Button size="lg" variant="secondary">View Properties</Button>
                            <Button size="lg" variant="outline">Tour Now</Button>
                        </div>
                    </div>
                </section>

                <section className="py-20 px-4 md:px-8">
                    <div className="container mx-auto">
                        <h2 className="text-3xl font-bold text-center mb-12">Featured Off-Market Properties</h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            <Card>
                                <img src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914" alt="Luxury Residential Complex" className="rounded-t-lg" />
                                <CardContent className="p-6">
                                    <h3 className="text-xl font-semibold mb-2">Luxury Residential Complex</h3>
                                    <p className="text-gray-600 mb-4">Miami, FL | Multi-family | 100 Units</p>
                                    <Button variant="link" className="p-0">View Details</Button>
                                </CardContent>
                            </Card>
                            <Card>
                                <img src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2" alt="Downtown Commercial Hub" className="rounded-t-lg" />
                                <CardContent className="p-6">
                                    <h3 className="text-xl font-semibold mb-2">Downtown Commercial Hub</h3>
                                    <p className="text-gray-600 mb-4">Austin, TX | Commercial | 50,000 sqft</p>
                                    <Button variant="link" className="p-0">View Details</Button>
                                </CardContent>
                            </Card>
                            <Card>
                                <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c" alt="Logistics & Distribution Center" className="rounded-t-lg" />
                                <CardContent className="p-6">
                                    <h3 className="text-xl font-semibold mb-2">Logistics & Distribution Center</h3>
                                    <p className="text-gray-600 mb-4">Dallas, TX | Industrial | 250,000 sqft</p>
                                    <Button variant="link" className="p-0">View Details</Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>

                <section className="bg-gray-50 py-20 px-4 md:px-8">
                    <div className="container mx-auto text-center">
                        <h2 className="text-3xl font-bold mb-12">Unlock Your Business Advantage</h2>
                        <div className="grid md:grid-cols-3 gap-8 text-left">
                            <div className="p-6">
                                <h3 className="text-xl font-semibold mb-2">Exclusive Listings</h3>
                                <p className="text-gray-600">Access a curated inventory of off-market properties not available anywhere else.</p>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-semibold mb-2">Seamless Integration</h3>
                                <p className="text-gray-600">Integrate with your existing tools and systems through our robust API for brokerages.</p>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-semibold mb-2">Powerful Insights</h3>
                                <p className="text-gray-600">Utilize market data and analytics to make informed investment decisions.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
